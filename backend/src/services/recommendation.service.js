/**
 * Recommendation Service
 * File: backend/src/services/recommendation.service.js
 *
 * Dual-Strategy Recommendation Engine:
 * 1. COLLABORATIVE FILTERING (User-User & Item-Item Cosine Similarity over persistent
 *    PostgreSQL `event_interactions` + `orders`) for general/homepage personalized discovery.
 * 2. CONTENT-BASED FILTERING (TF-IDF Cosine Similarity + Category + Domain Tags Jaccard +
 *    Geographic Proximity + Price Tier similarity) for detail-page item recommendations.
 */

import { query } from '../config/db.js';
import eventsService from './events.service.js';
import locationService from './location.service.js';
import {
  buildTfIdfVectors,
  cosineSimilarity,
  extractBlocksText,
  jaccardSimilarity,
  normalizeText,
} from '../utils/content-similarity.js';

const INTERACTION_WEIGHTS = {
  VIEW: 1.0,
  RESERVE: 2.5,
  PURCHASE: 5.0,
};

const BOILERPLATE_TAGS = new Set([
  'ticketflow',
  'event',
  'events',
  'su kien',
  'su kien 2026',
  'su kien noi bat',
]);

const RELATED_CATEGORIES = {
  TECH: new Set(['BUSINESS', 'DESIGN']),
  BUSINESS: new Set(['TECH', 'COMMUNITY']),
  DESIGN: new Set(['TECH', 'FILM', 'MUSIC']),
  MUSIC: new Set(['FILM', 'DESIGN', 'COMMUNITY']),
  FILM: new Set(['MUSIC', 'DESIGN']),
  SPORTS: new Set(['COMMUNITY', 'FOOD']),
  COMMUNITY: new Set(['SPORTS', 'FOOD', 'BUSINESS']),
  FOOD: new Set(['COMMUNITY', 'SPORTS']),
};

function computeStartingPrice(event) {
  const tiers = event?.ticket_tiers || event?.tiers || [];
  if (!Array.isArray(tiers) || tiers.length === 0) return null;
  let min = Infinity;
  for (const t of tiers) {
    const p = Number(t?.price);
    if (!Number.isNaN(p) && p >= 0 && p < min) {
      min = p;
    }
  }
  return Number.isFinite(min) ? min : null;
}

function computePriceSimilarity(eventA, eventB) {
  const priceA = computeStartingPrice(eventA);
  const priceB = computeStartingPrice(eventB);
  if (priceA === null || priceB === null) return 0.5;
  if (priceA === 0 && priceB === 0) return 1.0;
  if (priceA === 0 || priceB === 0) return 0.15;
  const logDiff = Math.abs(Math.log1p(priceA) - Math.log1p(priceB));
  return Math.max(0, 1 - logDiff / 3.0);
}

function computeCategorySimilarity(catA, catB) {
  const a = String(catA || '').toUpperCase().trim();
  const b = String(catB || '').toUpperCase().trim();
  if (!a || !b) return 0;
  if (a === b) return 1.0;
  if (RELATED_CATEGORIES[a]?.has(b)) return 0.35;
  return 0;
}

function computeGeoSimilarity(targetLocation, candidateLocation) {
  if (!targetLocation || !candidateLocation) {
    return { similarity: 0, distanceInfo: null };
  }
  const distanceInfo = locationService.calculateDistance(targetLocation, candidateLocation);
  if (distanceInfo.is_same_province) {
    return { similarity: 1.0, distanceInfo };
  }
  if (distanceInfo.distance_km !== null && distanceInfo.distance_km < 100) {
    return { similarity: 0.6, distanceInfo };
  }
  const provA = locationService.findProvince(targetLocation);
  const provB = locationService.findProvince(candidateLocation);
  if (provA && provB && provA.region === provB.region) {
    return { similarity: 0.25, distanceInfo };
  }
  return { similarity: 0, distanceInfo };
}

function computeVectorNorm(vecMap) {
  let sumSq = 0;
  for (const val of vecMap.values()) {
    sumSq += val * val;
  }
  return Math.sqrt(sumSq);
}

function resolveEventContentFields(event) {
  const tags = Array.isArray(event?.tags) ? event.tags.join(' ') : '';
  const blocksText = extractBlocksText(event?.blocks || event?.blog_blocks);
  const locationText = [event?.venue_name, event?.province, event?.location].filter(Boolean).join(' ');
  return [
    { text: event?.title || '', weight: 3.0 },
    { text: tags, weight: 2.5 },
    { text: event?.category || '', weight: 2.0 },
    { text: event?.description || '', weight: 1.0 },
    { text: blocksText, weight: 1.0 },
    { text: locationText, weight: 0.8 },
  ];
}

class RecommendationService {
  constructor() {
    // Fallback in-memory interaction store (used only if event_interactions table is unavailable)
    this.memoryInteractions = new Map(); // actorKey -> Map<eventId, { typeWeights: Map, count }>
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
      // Graceful fallback to memoryInteractions when table/FK is unavailable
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
   * Load User-Item implicit interaction matrix from PostgreSQL (`event_interactions` + `orders`).
   * Falls back to in-memory interactions only if DB query fails.
   */
  async _loadInteractionMatrix() {
    const matrix = new Map(); // actorKey -> Map<eventId, weight>
    const purchasesByActor = new Map(); // actorKey -> Set<eventId>
    const popularity = new Map(); // eventId -> { buyers: Set, viewers: Set, actors: Set, totalWeight: number }

    const addSignal = (actorKey, eventId, weight, isPurchase = false) => {
      if (!actorKey || !Number.isInteger(eventId) || eventId <= 0 || weight <= 0) return;
      if (!matrix.has(actorKey)) matrix.set(actorKey, new Map());
      const actorVec = matrix.get(actorKey);
      const prev = actorVec.get(eventId) || 0;
      actorVec.set(eventId, Math.max(prev, weight));

      if (isPurchase) {
        if (!purchasesByActor.has(actorKey)) purchasesByActor.set(actorKey, new Set());
        purchasesByActor.get(actorKey).add(eventId);
      }

      if (!popularity.has(eventId)) {
        popularity.set(eventId, { buyers: new Set(), viewers: new Set(), actors: new Set(), totalWeight: 0 });
      }
      const pop = popularity.get(eventId);
      pop.actors.add(actorKey);
      if (isPurchase) pop.buyers.add(actorKey);
      else pop.viewers.add(actorKey);
      pop.totalWeight += weight;
    };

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
        addSignal(actorKey, evId, effectiveWeight, type === 'PURCHASE');
      }
    } catch {
      // Fallback handled below if DB is offline / unmigrated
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
        if (!actorKey) continue;
        const evId = Number(row.event_id);
        const isPurchase = row.status === 'COMPLETED' || row.status === 'PAID';
        const weight = isPurchase ? INTERACTION_WEIGHTS.PURCHASE : INTERACTION_WEIGHTS.RESERVE;
        addSignal(actorKey, evId, weight, isPurchase);
      }
    } catch {
      // Ignore if orders unavailable in isolated unit tests
    }

    if (!loadedFromDb) {
      for (const [actorKey, evMap] of this.memoryInteractions.entries()) {
        for (const [evId, counts] of evMap.entries()) {
          if (counts.PURCHASE > 0) addSignal(actorKey, Number(evId), INTERACTION_WEIGHTS.PURCHASE, true);
          if (counts.RESERVE > 0) addSignal(actorKey, Number(evId), INTERACTION_WEIGHTS.RESERVE, false);
          if (counts.VIEW > 0) {
            const w = INTERACTION_WEIGHTS.VIEW + Math.min(1.5, Math.log1p(counts.VIEW - 1) * 0.5);
            addSignal(actorKey, Number(evId), w, false);
          }
        }
      }
    }

    return { matrix, purchasesByActor, popularity };
  }

  /**
   * Collaborative Filtering Engine (User-Based + Item-Based Cosine Similarity)
   * Used for general / homepage recommendations.
   */
  async getCollaborativeRecommendations({
    userId = null,
    visitorKey = null,
    currentEventId = null,
    userProvince = null,
    limit = 6,
  } = {}) {
    const numLimit = Math.max(1, parseInt(limit, 10) || 6);
    const excludeId = currentEventId ? Number(currentEventId) : null;
    const allEvents = await eventsService.listEvents();
    const liveEvents = allEvents.filter((e) => e.status === 'LIVE' && e.id !== excludeId);

    const { matrix, purchasesByActor, popularity } = await this._loadInteractionMatrix();

    // Build target actor vector (merge user:<id> and guest:<visitorKey> if both exist)
    const targetKeys = [];
    if (userId) targetKeys.push(`user:${Number(userId)}`);
    if (visitorKey) targetKeys.push(`guest:${String(visitorKey).slice(0, 110)}`);
    const targetKeySet = new Set(targetKeys);

    const targetVector = new Map();
    const targetPurchased = new Set();

    for (const k of targetKeys) {
      const vec = matrix.get(k);
      if (vec) {
        for (const [evId, w] of vec.entries()) {
          targetVector.set(evId, Math.max(targetVector.get(evId) || 0, w));
        }
      }
      const purch = purchasesByActor.get(k);
      if (purch) {
        for (const evId of purch) targetPurchased.add(evId);
      }
    }

    const candidates = liveEvents.filter((e) => !targetPurchased.has(e.id));
    const effectiveCandidates = candidates.length >= numLimit ? candidates : liveEvents;
    const candidateIds = new Set(effectiveCandidates.map((e) => e.id));

    // 1. User-Based Collaborative Filtering (Cosine similarity with significance weighting)
    const userCfScores = new Map(); // eventId -> { score, matchedNeighbors }
    const itemCfScores = new Map(); // eventId -> { score, coOccurrenceCount }
    let matchedNeighborCount = 0;

    if (targetVector.size > 0) {
      const targetNorm = computeVectorNorm(targetVector);
      const neighbors = [];

      for (const [otherKey, otherVec] of matrix.entries()) {
        if (targetKeySet.has(otherKey)) continue;
        let dot = 0;
        let sharedCount = 0;
        for (const [evId, tWeight] of targetVector.entries()) {
          const oWeight = otherVec.get(evId);
          if (oWeight !== undefined) {
            dot += tWeight * oWeight;
            sharedCount++;
          }
        }
        if (sharedCount === 0 || dot <= 0) continue;

        const otherNorm = computeVectorNorm(otherVec);
        if (otherNorm === 0 || targetNorm === 0) continue;

        const rawCosine = dot / (targetNorm * otherNorm);
        const significance = Math.min(1, sharedCount / 2);
        const sim = rawCosine * significance;
        if (sim > 0) {
          neighbors.push({ actorKey: otherKey, sim, vec: otherVec });
        }
      }

      neighbors.sort((a, b) => b.sim - a.sim);
      const topNeighbors = neighbors.slice(0, 25);
      matchedNeighborCount = topNeighbors.length;

      const acc = new Map();
      for (const n of topNeighbors) {
        for (const [evId, weight] of n.vec.entries()) {
          if (!candidateIds.has(evId)) continue;
          if (!acc.has(evId)) acc.set(evId, { weightedSum: 0, simSum: 0, count: 0 });
          const entry = acc.get(evId);
          entry.weightedSum += n.sim * weight;
          entry.simSum += n.sim;
          entry.count += 1;
        }
      }

      for (const [evId, entry] of acc.entries()) {
        if (entry.simSum > 0) {
          const predicted = (entry.weightedSum / entry.simSum) * (1 + 0.2 * Math.log1p(entry.count));
          userCfScores.set(evId, { score: predicted, matchedNeighbors: entry.count });
        }
      }

      // 2. Item-Based Collaborative Filtering (Item-Item Cosine Similarity across all actors)
      const itemVectors = new Map(); // eventId -> Map<actorKey, weight>
      for (const [actorKey, vec] of matrix.entries()) {
        if (targetKeySet.has(actorKey)) continue;
        for (const [evId, weight] of vec.entries()) {
          if (!itemVectors.has(evId)) itemVectors.set(evId, new Map());
          itemVectors.get(evId).set(actorKey, weight);
        }
      }

      const itemNorms = new Map();
      for (const [evId, actorVec] of itemVectors.entries()) {
        itemNorms.set(evId, computeVectorNorm(actorVec));
      }

      for (const candId of candidateIds) {
        const candVec = itemVectors.get(candId);
        const candNorm = itemNorms.get(candId) || 0;
        if (!candVec || candNorm === 0) continue;

        let itemWeightedSum = 0;
        let itemSimSum = 0;
        let coCount = 0;

        for (const [histId, targetWeight] of targetVector.entries()) {
          if (histId === candId) continue;
          const histVec = itemVectors.get(histId);
          const histNorm = itemNorms.get(histId) || 0;
          if (!histVec || histNorm === 0) continue;

          let dot = 0;
          let sharedUsers = 0;
          for (const [actorKey, wHist] of histVec.entries()) {
            const wCand = candVec.get(actorKey);
            if (wCand !== undefined) {
              dot += wHist * wCand;
              sharedUsers++;
            }
          }
          if (sharedUsers > 0 && dot > 0) {
            const itemSim = (dot / (histNorm * candNorm)) * Math.min(1, sharedUsers / 2);
            itemWeightedSum += itemSim * targetWeight;
            itemSimSum += itemSim;
            coCount += sharedUsers;
          }
        }

        if (itemSimSum > 0) {
          itemCfScores.set(candId, {
            score: itemWeightedSum / itemSimSum,
            coOccurrenceCount: coCount,
          });
        }
      }
    }

    // Score every candidate using CF first, then collaborative popularity for cold-start/backfill
    const scored = effectiveCandidates.map((event) => {
      const uCf = userCfScores.get(event.id) || { score: 0, matchedNeighbors: 0 };
      const iCf = itemCfScores.get(event.id) || { score: 0, coOccurrenceCount: 0 };
      const pop = popularity.get(event.id) || { buyers: new Set(), viewers: new Set(), actors: new Set(), totalWeight: 0 };

      const combinedCfRaw = 0.7 * uCf.score + 0.3 * iCf.score;
      const isAlreadyInteracted = targetVector.has(event.id);
      const noveltyFactor = isAlreadyInteracted ? 0.35 : 1.0;
      const cfFinalRaw = combinedCfRaw * noveltyFactor;

      const popularityScore =
        pop.buyers.size * 5 +
        pop.viewers.size * 1.5 +
        Math.log1p(pop.totalWeight);

      const { similarity: geoSim, distanceInfo } = userProvince
        ? computeGeoSimilarity(userProvince, event.province || event.location)
        : { similarity: 0, distanceInfo: null };

      const hasCfSignal = cfFinalRaw > 0;
      const normalizedScore = hasCfSignal
        ? Math.min(99, Math.round((45 + cfFinalRaw * 11) * 100) / 100)
        : Math.round((Math.min(44, 10 + popularityScore * 1.8) + geoSim * 6) * 100) / 100;

      const reasons = [];
      if (uCf.matchedNeighbors > 0 && !isAlreadyInteracted) {
        reasons.push(`Người dùng có sở thích tương đồng đã quan tâm (${uCf.matchedNeighbors} hồ sơ)`);
      }
      if (iCf.coOccurrenceCount > 0 && !isAlreadyInteracted) {
        reasons.push('Thường được quan tâm cùng các sự kiện bạn đã xem/đặt');
      }
      if (reasons.length === 0) {
        if (pop.actors.size > 0) {
          reasons.push(`Được ${pop.actors.size} người dùng quan tâm và đặt vé`);
        } else {
          reasons.push('Sự kiện nổi bật đang mở bán');
        }
        if (geoSim >= 0.6 && distanceInfo) {
          reasons.push(distanceInfo.is_same_province ? 'Tại khu vực của bạn' : 'Gần khu vực của bạn');
        }
      }

      return {
        ...event,
        recommendation_algorithm: 'COLLABORATIVE_FILTERING',
        recommendation_strategy: hasCfSignal ? 'collaborative_filtering' : 'collaborative_popularity_fallback',
        recommendation_score: normalizedScore,
        recommendation_reasons: reasons,
        distance_info: distanceInfo,
        cf_metrics: {
          user_cf_score: Math.round(uCf.score * 1000) / 1000,
          item_cf_score: Math.round(iCf.score * 1000) / 1000,
          matched_neighbors: uCf.matchedNeighbors,
          co_occurrence_count: iCf.coOccurrenceCount,
          popularity_users: pop.actors.size,
          is_novel: !isAlreadyInteracted,
        },
      };
    });

    // Prioritize items with CF signal over popularity fallback, then sort by score descending
    scored.sort((a, b) => {
      const aHasCf = a.recommendation_strategy === 'collaborative_filtering' ? 1 : 0;
      const bHasCf = b.recommendation_strategy === 'collaborative_filtering' ? 1 : 0;
      if (aHasCf !== bHasCf) return bHasCf - aHasCf;
      if (b.recommendation_score !== a.recommendation_score) {
        return b.recommendation_score - a.recommendation_score;
      }
      return a.id - b.id;
    });

    const results = scored.slice(0, numLimit);
    const hasAnyCf = results.some((r) => r.recommendation_strategy === 'collaborative_filtering');

    return {
      recommendations: results,
      meta: {
        algorithm: 'COLLABORATIVE_FILTERING',
        strategy_used: hasAnyCf ? 'user_and_item_collaborative_filtering' : 'collaborative_popularity_fallback',
        target_interactions_count: targetVector.size,
        matched_neighbor_count: matchedNeighborCount,
      },
    };
  }

  /**
   * Content-Based Filtering Engine (TF-IDF Cosine + Category + Tags Jaccard + Geo + Price Tier)
   * Used when viewing an event detail page (`currentEventId` provided).
   */
  async getContentBasedRecommendations({
    currentEventId = null,
    category = null,
    tags = [],
    userProvince = null,
    limit = 8,
  } = {}) {
    const numLimit = Math.max(1, parseInt(limit, 10) || 8);
    const excludeId = currentEventId ? Number(currentEventId) : null;
    const allEvents = await eventsService.listEvents();
    const candidates = allEvents.filter((e) => e.status === 'LIVE' && e.id !== excludeId);

    let sourceEvent = excludeId ? allEvents.find((e) => e.id === excludeId) : null;
    if (!sourceEvent && excludeId) {
      sourceEvent = await eventsService.getEventById(excludeId).catch(() => null);
    }

    const fallbackTags = Array.isArray(tags) ? tags.filter(Boolean) : [];
    const effectiveSource = sourceEvent || {
      id: excludeId || 0,
      title: fallbackTags.join(' '),
      category: category || '',
      tags: fallbackTags,
      description: '',
      location: userProvince || '',
      province: userProvince || '',
      ticket_tiers: [],
    };

    const corpus = [effectiveSource, ...candidates];
    const tfidfVectors = buildTfIdfVectors(corpus, resolveEventContentFields);
    const sourceVec = tfidfVectors[0];

    const sourceTags = Array.isArray(effectiveSource.tags) && effectiveSource.tags.length > 0
      ? effectiveSource.tags
      : fallbackTags;
    const sourceGeo = effectiveSource.province || effectiveSource.province_code || effectiveSource.location || userProvince;

    const scored = candidates.map((candidate, idx) => {
      const candVec = tfidfVectors[idx + 1];
      const { similarity: tfidfSim, matchedTerms } = cosineSimilarity(sourceVec, candVec, 3);
      const catSim = computeCategorySimilarity(effectiveSource.category || category, candidate.category);
      const candTags = Array.isArray(candidate.tags) ? candidate.tags : [];
      const tagsJaccard = jaccardSimilarity(sourceTags, candTags, BOILERPLATE_TAGS);

      const candGeo = candidate.province || candidate.province_code || candidate.location;
      const { similarity: sourceGeoSim, distanceInfo: sourceDist } = computeGeoSimilarity(sourceGeo, candGeo);
      const { similarity: userGeoSim, distanceInfo: userDist } = userProvince
        ? computeGeoSimilarity(userProvince, candGeo)
        : { similarity: 0, distanceInfo: null };
      const geoSim = Math.min(1, sourceGeoSim + (userProvince ? userGeoSim * 0.2 : 0));

      const priceSim = computePriceSimilarity(effectiveSource, candidate);

      const totalNormalized =
        0.45 * tfidfSim +
        0.25 * catSim +
        0.15 * tagsJaccard +
        0.10 * geoSim +
        0.05 * priceSim;

      const score = Math.round(totalNormalized * 10000) / 100;
      const reasons = [];

      if (catSim >= 1.0 && candidate.category) {
        reasons.push(`Cùng chủ đề ${candidate.category}`);
      } else if (catSim > 0 && candidate.category) {
        reasons.push(`Chủ đề liên quan (${candidate.category})`);
      }
      if (tfidfSim > 0.08 && matchedTerms.length > 0) {
        reasons.push(`Nội dung tương đồng (${matchedTerms.join(', ')})`);
      }
      if (tagsJaccard > 0) {
        reasons.push('Thẻ chủ đề tương đồng');
      }
      if (sourceGeoSim >= 0.6) {
        reasons.push(sourceDist?.is_same_province ? `Cùng khu vực ${candidate.province || candidate.location}` : 'Khu vực lân cận');
      }
      if (reasons.length === 0) {
        reasons.push('Đặc điểm sự kiện phù hợp');
      }

      return {
        ...candidate,
        recommendation_algorithm: 'CONTENT_BASED',
        recommendation_strategy: 'content_based',
        recommendation_score: score,
        recommendation_reasons: reasons,
        distance_info: userDist || sourceDist,
        cb_metrics: {
          tfidf_similarity: Math.round(tfidfSim * 1000) / 1000,
          category_similarity: Math.round(catSim * 1000) / 1000,
          tags_jaccard: Math.round(tagsJaccard * 1000) / 1000,
          geo_similarity: Math.round(geoSim * 1000) / 1000,
          price_similarity: Math.round(priceSim * 1000) / 1000,
          matched_terms: matchedTerms,
        },
      };
    });

    scored.sort((a, b) => {
      if (b.recommendation_score !== a.recommendation_score) {
        return b.recommendation_score - a.recommendation_score;
      }
      if ((b.cb_metrics?.tfidf_similarity || 0) !== (a.cb_metrics?.tfidf_similarity || 0)) {
        return (b.cb_metrics?.tfidf_similarity || 0) - (a.cb_metrics?.tfidf_similarity || 0);
      }
      return a.id - b.id;
    });

    return {
      recommendations: scored.slice(0, numLimit),
      meta: {
        algorithm: 'CONTENT_BASED',
        strategy_used: 'content_based',
        source_event_id: excludeId,
      },
    };
  }

  /**
   * Unified entry point preserving array return contract while routing by context:
   * - Detail page (`currentEventId` set or `mode === 'content_based'`) -> Content-Based Filtering
   * - General / Home feed -> Collaborative Filtering
   */
  async recommendWithMeta(options = {}) {
    const requestedMode = normalizeText(options.mode || '');
    const hasCurrentId = Boolean(options.currentEventId);

    if (requestedMode === 'content_based' || requestedMode === 'content based' || (hasCurrentId && requestedMode !== 'collaborative')) {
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
