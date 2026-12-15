/**
 * Recommendation Service (Node Data Loader + Python ML Engine Bridge)
 * File: backend/src/services/recommendation.service.js
 *
 * Persists user/guest interaction signals to PostgreSQL (`event_interactions` + `orders`),
 * prepares compact feature projections, and delegates Collaborative Filtering (User-User +
 * Item-Item Cosine) & Content-Based Filtering (TF-IDF + Category + Tags + Geo + Price)
 * to the Python Recommender engine (`backend/recommender/`).
 */

import { query } from '../config/db.js';
import { appCache } from '../utils/cache.js';
import { extractBlocksText, normalizeText, rankByTfIdfSimilarity } from '../utils/content-similarity.js';
import eventsService from './events.service.js';
import pythonRecommender, { mergeScoredItems } from './python-recommender.client.js';

const INTERACTION_WEIGHTS = {
  VIEW: 1.0,
  RESERVE: 2.5,
  PURCHASE: 5.0,
};

function computeStartingPrice(event) {
  const tiers = event?.ticket_tiers || event?.tiers || [];
  if (!Array.isArray(tiers) || tiers.length === 0) return null;
  let min = Infinity;
  for (const t of tiers) {
    const p = Number(t?.price);
    if (!Number.isNaN(p) && p >= 0 && p < min) min = p;
  }
  return Number.isFinite(min) ? min : null;
}

function projectEventForPython(ev) {
  if (!ev) return null;
  return {
    id: Number(ev.id),
    status: ev.status || 'LIVE',
    title: ev.title || '',
    category: ev.category || '',
    tags: Array.isArray(ev.tags) ? ev.tags : [],
    description: ev.description || '',
    blocks: Array.isArray(ev.blocks) ? ev.blocks : (Array.isArray(ev.blog_blocks) ? ev.blog_blocks : []),
    venue_name: ev.venue_name || null,
    province: ev.province || null,
    province_code: ev.province_code || null,
    location: ev.location || null,
    min_price: computeStartingPrice(ev),
  };
}

class RecommendationService {
  constructor() {
    this.memoryInteractions = new Map();
  }

  _resolveActorParams(actorOrOptions, maybeEventId) {
    if (actorOrOptions && typeof actorOrOptions === 'object') {
      const userId = actorOrOptions.userId ? Number(actorOrOptions.userId) : null;
      const visitorKey = actorOrOptions.visitorKey ? String(actorOrOptions.visitorKey).trim() : null;
      const eventId = Number(actorOrOptions.eventId ?? maybeEventId);
      return { userId: Number.isFinite(userId) && userId > 0 ? userId : null, visitorKey, eventId };
    }

    const eventId = Number(maybeEventId);
    if (actorOrOptions === null || actorOrOptions === undefined || actorOrOptions === '') {
      return { userId: null, visitorKey: null, eventId };
    }
    const raw = String(actorOrOptions).trim();
    const isNumericUser = /^\d+$/.test(raw);
    return {
      userId: isNumericUser ? Number(raw) : null,
      visitorKey: isNumericUser ? null : raw,
      eventId,
    };
  }

  _buildActorKey(userId, visitorKey) {
    if (userId) return `user:${Number(userId)}`;
    if (visitorKey) return `guest:${String(visitorKey).slice(0, 110)}`;
    return null;
  }

  _recordMemoryInteraction(actorKey, eventId, interactionType) {
    if (!actorKey || !eventId) return;
    if (!this.memoryInteractions.has(actorKey)) {
      this.memoryInteractions.set(actorKey, new Map());
    }
    const userMap = this.memoryInteractions.get(actorKey);
    if (!userMap.has(eventId)) {
      userMap.set(eventId, { VIEW: 0, RESERVE: 0, PURCHASE: 0 });
    }
    const entry = userMap.get(eventId);
    entry[interactionType] = (entry[interactionType] || 0) + 1;
  }

  async _persistInteraction(actorOrOptions, maybeEventId, interactionType) {
    const { userId, visitorKey, eventId } = this._resolveActorParams(actorOrOptions, maybeEventId);
    if (!Number.isInteger(eventId) || eventId <= 0) return;

    const actorKey = this._buildActorKey(userId, visitorKey);
    if (!actorKey) return;

    this._recordMemoryInteraction(actorKey, eventId, interactionType);
    appCache.invalidatePrefix('recs:');

    try {
      await query(
        `INSERT INTO event_interactions (
           actor_key, user_id, event_id, interaction_type, interaction_count, last_interacted_at, created_at
         ) VALUES ($1, $2, $3, $4, 1, NOW(), NOW())
         ON CONFLICT (actor_key, event_id, interaction_type) DO UPDATE SET
           interaction_count = public.event_interactions.interaction_count + 1,
           user_id = COALESCE(public.event_interactions.user_id, EXCLUDED.user_id),
           last_interacted_at = NOW()`,
        [actorKey, userId || null, eventId, interactionType]
      );
    } catch {
      // Fallback to in-memory tracking if table is unavailable
    }
  }

  trackView(userIdOrOptions, eventId) {
    return this._persistInteraction(userIdOrOptions, eventId, 'VIEW');
  }

  trackReserve(userIdOrOptions, eventId) {
    return this._persistInteraction(userIdOrOptions, eventId, 'RESERVE');
  }

  trackPurchase(userIdOrOptions, eventId) {
    return this._persistInteraction(userIdOrOptions, eventId, 'PURCHASE');
  }

  /**
   * Loads compact [actorKey, eventId, weight, isPurchase] tuples from PostgreSQL with
   * single-flight micro-cache protection against traffic spikes.
   */
  async _loadInteractionTuples() {
    return appCache.getOrCompute('recs:matrix', 15000, async () => {
      const tuples = [];
      let loadedFromDb = false;

      try {
        const interRes = await query(
          `SELECT actor_key, user_id, event_id, interaction_type, interaction_count
           FROM event_interactions`
        );
        loadedFromDb = true;
        for (const row of interRes.rows || []) {
          const actorKey = row.user_id ? `user:${Number(row.user_id)}` : row.actor_key;
          const evId = Number(row.event_id);
          const type = String(row.interaction_type || 'VIEW').toUpperCase();
          const count = Math.max(1, Number(row.interaction_count || 1));
          const baseWeight = INTERACTION_WEIGHTS[type] || 1.0;
          const effectiveWeight = type === 'VIEW'
            ? baseWeight + Math.min(1.5, Math.log1p(count - 1) * 0.5)
            : baseWeight;
          if (actorKey && Number.isInteger(evId) && evId > 0) {
            tuples.push([actorKey, evId, effectiveWeight, type === 'PURCHASE']);
          }
        }
      } catch {
        // Handled via memory fallback below
      }

      try {
        const ordRes = await query(
          `SELECT user_id, LOWER(TRIM(email)) AS email, event_id, status
           FROM orders
           WHERE event_id IS NOT NULL
             AND status IN ('COMPLETED', 'PAID', 'RESERVED')`
        );
        loadedFromDb = true;
        for (const row of ordRes.rows || []) {
          const actorKey = row.user_id
            ? `user:${Number(row.user_id)}`
            : (row.email ? `email:${row.email}` : null);
          const evId = Number(row.event_id);
          const isPurchase = row.status === 'COMPLETED' || row.status === 'PAID';
          const weight = isPurchase ? INTERACTION_WEIGHTS.PURCHASE : INTERACTION_WEIGHTS.RESERVE;
          if (actorKey && Number.isInteger(evId) && evId > 0) {
            tuples.push([actorKey, evId, weight, isPurchase]);
          }
        }
      } catch {
        // Ignore in isolated unit tests
      }

      if (!loadedFromDb) {
        for (const [actorKey, evMap] of this.memoryInteractions.entries()) {
          for (const [evId, counts] of evMap.entries()) {
            if (counts.PURCHASE > 0) tuples.push([actorKey, Number(evId), INTERACTION_WEIGHTS.PURCHASE, true]);
            if (counts.RESERVE > 0) tuples.push([actorKey, Number(evId), INTERACTION_WEIGHTS.RESERVE, false]);
            if (counts.VIEW > 0) {
              const w = INTERACTION_WEIGHTS.VIEW + Math.min(1.5, Math.log1p(counts.VIEW - 1) * 0.5);
              tuples.push([actorKey, Number(evId), w, false]);
            }
          }
        }
      }

      return tuples;
    });
  }

  async _getCompactEvents() {
    const allEvents = await eventsService.listEvents();
    const projected = await appCache.getOrCompute('events:py_projected', 5000, async () =>
      allEvents.map(projectEventForPython)
    );
    return { allEvents, projected };
  }

  async getCollaborativeRecommendations({
    userId = null,
    visitorKey = null,
    currentEventId = null,
    userProvince = null,
    limit = 6,
  } = {}) {
    const numLimit = Math.max(1, parseInt(limit, 10) || 6);
    const excludeId = currentEventId ? Number(currentEventId) : null;
    const cacheKey = `recs:cf:${userId || ''}:${visitorKey || ''}:${excludeId || ''}:${userProvince || ''}:${numLimit}`;

    return appCache.getOrCompute(cacheKey, 5000, async () => {
      const [{ allEvents, projected }, interactions] = await Promise.all([
        this._getCompactEvents(),
        this._loadInteractionTuples(),
      ]);

      try {
        const result = await pythonRecommender.recommendEvents({
          mode: 'collaborative',
          events: projected,
          interactions,
          user_id: userId ? Number(userId) : null,
          visitor_key: visitorKey || null,
          current_event_id: excludeId,
          user_province: userProvince || null,
          limit: numLimit,
        });

        return {
          recommendations: mergeScoredItems(allEvents, result.items || []),
          meta: result.meta,
        };
      } catch (err) {
        console.warn('[RecommendationService] Collaborative fallback triggered:', err.message);
        const popScores = new Map();
        for (const [, evId, w] of interactions) {
          popScores.set(evId, (popScores.get(evId) || 0) + Number(w || 1));
        }
        const normProv = normalizeText(userProvince || '');
        const fallback = allEvents
          .filter((e) => Number(e.id) !== excludeId && ['LIVE', 'PUBLISHED', 'UPCOMING'].includes(String(e.status || 'LIVE').toUpperCase()))
          .sort((a, b) => {
            const provA = normProv && normalizeText(`${a.province || ''} ${a.province_code || ''}`).includes(normProv) ? 2 : 0;
            const provB = normProv && normalizeText(`${b.province || ''} ${b.province_code || ''}`).includes(normProv) ? 2 : 0;
            return (popScores.get(Number(b.id)) || 0) + provB - ((popScores.get(Number(a.id)) || 0) + provA);
          })
          .slice(0, numLimit);
        return {
          recommendations: fallback,
          meta: { algorithm: 'COLLABORATIVE_FALLBACK', engine: 'js_fallback' },
        };
      }
    });
  }

  async getContentBasedRecommendations({
    currentEventId = null,
    category = null,
    tags = [],
    userProvince = null,
    limit = 8,
  } = {}) {
    const numLimit = Math.max(1, parseInt(limit, 10) || 8);
    const excludeId = currentEventId ? Number(currentEventId) : null;
    const cleanTags = Array.isArray(tags) ? tags.filter(Boolean) : [];
    const cacheKey = `recs:cb:${excludeId || ''}:${category || ''}:${cleanTags.join(',')}:${userProvince || ''}:${numLimit}`;

    return appCache.getOrCompute(cacheKey, 15000, async () => {
      const { allEvents, projected } = await this._getCompactEvents();

      let sourceEvent = excludeId ? allEvents.find((e) => Number(e.id) === excludeId) : null;
      if (!sourceEvent && excludeId) {
        sourceEvent = await eventsService.getEventById(excludeId).catch(() => null);
      }

      try {
        const result = await pythonRecommender.recommendEvents({
          mode: 'content_based',
          events: projected,
          source_event: sourceEvent ? projectEventForPython(sourceEvent) : null,
          current_event_id: excludeId,
          category: category || null,
          tags: cleanTags,
          user_province: userProvince || null,
          limit: numLimit,
        });

        return {
          recommendations: mergeScoredItems(allEvents, result.items || []),
          meta: result.meta,
        };
      } catch (err) {
        console.warn('[RecommendationService] Content-based fallback triggered:', err.message);
        const candidates = allEvents.filter(
          (e) => Number(e.id) !== excludeId && ['LIVE', 'PUBLISHED', 'UPCOMING'].includes(String(e.status || 'LIVE').toUpperCase())
        );
        const normCat = String(category || sourceEvent?.category || '').toUpperCase();
        const normProv = normalizeText(userProvince || sourceEvent?.province || '');
        const fallback = rankByTfIdfSimilarity({
          sourceDoc: sourceEvent || (cleanTags.length || category ? { title: cleanTags.join(' '), category, tags: cleanTags } : null),
          candidates,
          getFields: (e) => [
            { text: e.title || '', weight: 3 },
            { text: Array.isArray(e.tags) ? e.tags.join(' ') : '', weight: 2 },
            { text: `${e.category || ''} ${e.description || ''} ${extractBlocksText(e.blocks || e.blog_blocks)}`, weight: 1 },
          ],
          extraScoreFn: (e) => {
            let bonus = 0;
            if (normCat && String(e.category || '').toUpperCase() === normCat) bonus += 0.2;
            if (normProv && normalizeText(`${e.province || ''} ${e.province_code || ''}`).includes(normProv)) bonus += 0.1;
            return bonus;
          },
          limit: numLimit,
        });
        return {
          recommendations: fallback,
          meta: { algorithm: 'CONTENT_BASED_FALLBACK', engine: 'js_fallback' },
        };
      }
    });
  }

  async recommendWithMeta(options = {}) {
    const requestedMode = normalizeText(options.mode || '');
    const hasCurrentId = Boolean(options.currentEventId);

    if (
      requestedMode === 'content_based' ||
      requestedMode === 'content based' ||
      (hasCurrentId && requestedMode !== 'collaborative')
    ) {
      return this.getContentBasedRecommendations(options);
    }
    return this.getCollaborativeRecommendations(options);
  }

  async getRecommendations(options = {}) {
    const { recommendations } = await this.recommendWithMeta(options);
    return recommendations;
  }
}

export default new RecommendationService();
