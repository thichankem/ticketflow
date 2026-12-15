/**
 * TicketFlow - Recommendation Engine Tests (Collaborative Filtering + Content-Based)
 * File: backend/tests/recommendation.test.js
 *
 * Verifies:
 * 1. TF-IDF & Jaccard content similarity utilities
 * 2. Persistent PostgreSQL `event_interactions` tracking (VIEW / RESERVE / PURCHASE)
 * 3. Collaborative Filtering (User-User + Item-Item cosine similarity & popularity fallback)
 * 4. Content-Based Filtering for Event detail page (TF-IDF + Category + Tags + Geo + Price)
 * 5. Content-Based Filtering for News detail page & Star detail page
 * 6. HTTP API integration with optionalAuthenticateToken & x-visitor-id
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { query, closePool } from '../src/config/db.js';
import recommendationService from '../src/services/recommendation.service.js';
import eventsService from '../src/services/events.service.js';
import newsService from '../src/services/news.service.js';
import pythonRecommender from '../src/services/python-recommender.client.js';
import { generateAccessToken } from '../src/utils/token.js';
import {
  buildTfIdfVectors,
  cosineSimilarity,
  jaccardSimilarity,
  tokenizeText,
} from '../src/utils/content-similarity.js';

describe('Dual Recommendation System (Collaborative Filtering & Content-Based)', () => {
  const testPrefix = `test_rec_${Date.now()}`;
  const createdActorKeys = [];
  const createdUserIds = [];

  before(async () => {
    // Ensure migration 027 table exists
    const tableCheck = await query(`SELECT to_regclass('public.event_interactions') AS tbl`);
    assert.ok(tableCheck.rows[0]?.tbl, 'event_interactions table must exist');
  });

  after(async () => {
    if (createdActorKeys.length > 0) {
      await query('DELETE FROM event_interactions WHERE actor_key = ANY($1)', [createdActorKeys]).catch(() => {});
    }
    if (createdUserIds.length > 0) {
      await query('DELETE FROM users WHERE id = ANY($1)', [createdUserIds]).catch(() => {});
    }
    await closePool();
  });

  test('1. Content similarity utilities compute accurate TF-IDF cosine and Jaccard scores', () => {
    const tokens = tokenizeText('<p>Hội thảo Công nghệ AI &amp; Cloud Computing 2026!</p>');
    assert.ok(tokens.includes('cong') && tokens.includes('nghe') && tokens.includes('ai') && tokens.includes('cloud'));

    const docs = [
      { title: 'Vietnam Tech AI Cloud Summit', tags: ['TECH', 'AI', 'Cloud'] },
      { title: 'Hanoi AI and Cloud Expo', tags: ['TECH', 'AI'] },
      { title: 'Saigon Indie Jazz Acoustic Night', tags: ['MUSIC', 'Jazz'] },
    ];
    const vectors = buildTfIdfVectors(docs, (d) => [
      { text: d.title, weight: 3 },
      { text: d.tags.join(' '), weight: 2 },
    ]);

    const simTech = cosineSimilarity(vectors[0], vectors[1]);
    const simMusic = cosineSimilarity(vectors[0], vectors[2]);

    assert.ok(simTech.similarity > simMusic.similarity, 'AI/Cloud doc must be closer to AI/Cloud than to Jazz');
    assert.ok(simTech.matchedTerms.includes('ai') || simTech.matchedTerms.includes('cloud'));

    const jac = jaccardSimilarity(['TECH', 'AI', 'TicketFlow'], ['TECH', 'Cloud', 'TicketFlow'], new Set(['ticketflow']));
    assert.strictEqual(Number(jac.toFixed(4)), Number((1 / 3).toFixed(4)));
  });

  test('2. Collaborative Filtering recommends unseen items liked by cosine-similar neighbors', async () => {
    const actorA = `guest:${testPrefix}_userA`;
    const actorB = `guest:${testPrefix}_userB`;
    const actorC = `guest:${testPrefix}_userC`;
    createdActorKeys.push(actorA, actorB, actorC);

    // Pick 4 real LIVE event IDs from DB
    const evRes = await query("SELECT id FROM events WHERE status = 'LIVE' AND deleted_at IS NULL ORDER BY id ASC LIMIT 6");
    assert.ok(evRes.rows.length >= 4, 'Need at least 4 LIVE events in database');
    const [ev1, ev2, ev3, ev4] = evRes.rows.map((r) => Number(r.id));

    // Actor A bought ev1 and viewed ev2
    await recommendationService.trackPurchase({ visitorKey: `${testPrefix}_userA`, eventId: ev1 });
    await recommendationService.trackView({ visitorKey: `${testPrefix}_userA`, eventId: ev2 });

    // Actor B (similar neighbor) interacted with ev1, ev2, and also bought ev3 (target recommendation)
    await recommendationService.trackPurchase({ visitorKey: `${testPrefix}_userB`, eventId: ev1 });
    await recommendationService.trackView({ visitorKey: `${testPrefix}_userB`, eventId: ev2 });
    await recommendationService.trackPurchase({ visitorKey: `${testPrefix}_userB`, eventId: ev3 });

    // Actor C (unrelated) only viewed ev4
    await recommendationService.trackView({ visitorKey: `${testPrefix}_userC`, eventId: ev4 });

    const { recommendations, meta } = await recommendationService.recommendWithMeta({
      visitorKey: `${testPrefix}_userA`,
      limit: 6,
    });

    assert.strictEqual(meta.algorithm, 'COLLABORATIVE_FILTERING');
    assert.strictEqual(meta.strategy_used, 'user_and_item_collaborative_filtering');
    assert.strictEqual(meta.engine, 'python');
    assert.ok(recommendations.length > 0);
    assert.strictEqual(
      recommendations.some((e) => e.id === ev1),
      false,
      'Already purchased event ev1 should be excluded when enough candidates exist'
    );

    const recEv3 = recommendations.find((e) => e.id === ev3);
    assert.ok(recEv3, 'Neighbor-purchased event ev3 must appear in CF recommendations');
    assert.strictEqual(recEv3.recommendation_algorithm, 'COLLABORATIVE_FILTERING');
    assert.strictEqual(recEv3.recommendation_strategy, 'collaborative_filtering');
    assert.ok(recEv3.cf_metrics.matched_neighbors >= 1);
  });

  test('3. Collaborative Filtering handles cold-start visitor cleanly via popularity fallback', async () => {
    const { recommendations, meta } = await recommendationService.recommendWithMeta({
      visitorKey: `${testPrefix}_coldstart_visitor`,
      limit: 5,
    });

    assert.strictEqual(meta.algorithm, 'COLLABORATIVE_FILTERING');
    assert.strictEqual(meta.target_interactions_count, 0);
    assert.strictEqual(recommendations.length, 5);
    for (const item of recommendations) {
      assert.strictEqual(item.recommendation_algorithm, 'COLLABORATIVE_FILTERING');
      assert.strictEqual(item.recommendation_strategy, 'collaborative_popularity_fallback');
    }
  });

  test('4. Content-Based Filtering on event detail page matches content & ignores collaborative noise', async () => {
    // Event 1 is Global Tech Summit 2026 (TECH)
    const { recommendations, meta } = await recommendationService.recommendWithMeta({
      currentEventId: 1,
      limit: 8,
    });

    assert.strictEqual(meta.algorithm, 'CONTENT_BASED');
    assert.strictEqual(meta.strategy_used, 'content_based');
    assert.strictEqual(meta.engine, 'python');
    assert.ok(recommendations.length > 0);
    assert.strictEqual(
      recommendations.some((e) => e.id === 1),
      false,
      'Current event itself must be excluded from detail recommendations'
    );

    const topRec = recommendations[0];
    assert.strictEqual(topRec.recommendation_algorithm, 'CONTENT_BASED');
    assert.strictEqual(topRec.recommendation_strategy, 'content_based');
    assert.strictEqual(topRec.category, 'TECH', 'Top content-based recommendation for Tech Summit should be TECH');

    // Add massive fake views to an unrelated MUSIC event (id 2) -> Content-Based ranking must remain unchanged
    const noiseActor = `guest:${testPrefix}_noise`;
    createdActorKeys.push(noiseActor);
    for (let i = 0; i < 10; i++) {
      await recommendationService.trackView({ visitorKey: `${testPrefix}_noise`, eventId: 2 });
    }

    const { recommendations: afterNoise } = await recommendationService.recommendWithMeta({
      currentEventId: 1,
      limit: 8,
    });
    assert.deepStrictEqual(
      afterNoise.map((e) => e.id),
      recommendations.map((e) => e.id),
      'Content-Based recommendations must not be skewed by collaborative view counts'
    );
  });

  test('5. HTTP API routes enforce mode routing, optionalAuthenticateToken, and view persistence', async () => {
    // Create a clean test user so we don't mutate canonical seed users
    const userInsert = await query(
      `INSERT INTO users (email, password, first_name, last_name, role, account_id, created_at, updated_at)
       VALUES ($1, 'hashed_pw', 'CF', 'Tester', 'ATTENDEE', 3, NOW(), NOW())
       RETURNING id`,
      [`${testPrefix}@ticketflow.test`]
    );
    const testUserId = Number(userInsert.rows[0].id);
    createdUserIds.push(testUserId);
    createdActorKeys.push(`user:${testUserId}`);

    const token = generateAccessToken({ id: testUserId, role: 'ATTENDEE' });

    // Viewing event 1 while authenticated persists VIEW in event_interactions
    const detailRes = await request(app)
      .get('/api/events/1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.strictEqual(Number(detailRes.body.event.id), 1);

    const dbViewRes = await query(
      "SELECT actor_key, user_id, event_id, interaction_type FROM event_interactions WHERE actor_key = $1 AND event_id = 1 AND interaction_type = 'VIEW'",
      [`user:${testUserId}`]
    );
    assert.strictEqual(dbViewRes.rowCount, 1, 'GET /api/events/:id must persist VIEW interaction for authenticated user');

    // Also verify anonymous visitor header persistence
    const guestVisitor = `${testPrefix}_http_guest`;
    createdActorKeys.push(`guest:${guestVisitor}`);
    await request(app)
      .get('/api/events/2')
      .set('x-visitor-id', guestVisitor)
      .expect(200);

    const guestViewRes = await query(
      "SELECT actor_key, event_id FROM event_interactions WHERE actor_key = $1 AND event_id = 2 AND interaction_type = 'VIEW'",
      [`guest:${guestVisitor}`]
    );
    assert.strictEqual(guestViewRes.rowCount, 1, 'GET /api/events/:id must persist VIEW interaction for x-visitor-id');

    // Home recommendation endpoint -> Collaborative Filtering with optionalAuthenticateToken
    const cfRes = await request(app)
      .get('/api/events/recommendations?limit=6')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    assert.strictEqual(cfRes.body.algorithm, 'COLLABORATIVE_FILTERING');
    assert.ok(cfRes.body.meta.target_interactions_count >= 1, 'Authenticated user view must be recognized via optionalAuthenticateToken');
    assert.ok(Array.isArray(cfRes.body.recommendations) && cfRes.body.recommendations.length > 0);

    // Detail page recommendation endpoint -> Content-Based Filtering
    const cbRes = await request(app)
      .get('/api/events/recommendations?current_id=1&mode=content_based&limit=6')
      .expect(200);
    assert.strictEqual(cbRes.body.algorithm, 'CONTENT_BASED');
    assert.strictEqual(cbRes.body.meta.source_event_id, 1);
    assert.strictEqual(cbRes.body.recommendations.some((e) => Number(e.id) === 1), false);
  });

  test('6. News and Star detail related endpoints return Content-Based recommendations', async () => {
    const newsRes = await request(app).get('/api/news?limit=2').expect(200);
    if (newsRes.body.posts?.length >= 2) {
      const targetPostId = newsRes.body.posts[0].id;
      const relNewsRes = await request(app).get(`/api/news/${targetPostId}/related?limit=4`).expect(200);
      assert.strictEqual(relNewsRes.body.algorithm, 'CONTENT_BASED');
      assert.strictEqual(relNewsRes.body.meta.engine, 'python');
      assert.strictEqual(relNewsRes.body.posts.some((p) => Number(p.id) === Number(targetPostId)), false);
    }

    const starsRes = await request(app).get('/api/stars?limit=2').expect(200);
    if (starsRes.body.stars?.length >= 2) {
      const targetStarId = starsRes.body.stars[0].id;
      const relStarsRes = await request(app).get(`/api/stars/${targetStarId}/related?limit=4`).expect(200);
      assert.strictEqual(relStarsRes.body.algorithm, 'CONTENT_BASED');
      assert.strictEqual(relStarsRes.body.meta.engine, 'python');
      assert.strictEqual(relStarsRes.body.stars.some((s) => Number(s.id) === Number(targetStarId)), false);
    }
  });

  test('7. Non-numeric IDs return 400/404 cleanly instead of PostgreSQL 500 syntax errors', async () => {
    assert.strictEqual(await eventsService.getEventById('abc'), null);
    assert.strictEqual(await eventsService.getEventById(-5), null);
    await assert.rejects(() => newsService.getPostById('abc'), (err) => err?.statusCode === 400);
    await assert.rejects(() => newsService.getPostById(0), (err) => err?.statusCode === 400);

    await request(app).get('/api/events/abc').expect(404);
    await request(app).get('/api/news/abc').expect(400);
  });

  test('8. Recommendations, news, and stars fall back cleanly to js_fallback when Python recommender fails', async () => {
    const origEvents = pythonRecommender.recommendEvents;
    const origNews = pythonRecommender.recommendNews;
    const origStars = pythonRecommender.recommendStars;

    pythonRecommender.recommendEvents = async () => {
      throw new Error('Simulated Python recommender outage');
    };
    pythonRecommender.recommendNews = async () => {
      throw new Error('Simulated Python news outage');
    };
    pythonRecommender.recommendStars = async () => {
      throw new Error('Simulated Python stars outage');
    };

    try {
      const cfFallback = await recommendationService.recommendWithMeta({
        visitorKey: `${testPrefix}_fallback_cf`,
        limit: 5,
      });
      assert.strictEqual(cfFallback.meta.engine, 'js_fallback');
      assert.ok(Array.isArray(cfFallback.recommendations));

      const cbFallback = await recommendationService.recommendWithMeta({
        currentEventId: 1,
        limit: 5,
      });
      assert.strictEqual(cbFallback.meta.engine, 'js_fallback');
      assert.strictEqual(cbFallback.recommendations.some((e) => Number(e.id) === 1), false);

      const newsRes = await request(app).get('/api/news?limit=2').expect(200);
      if (newsRes.body.posts?.length >= 2) {
        const targetPostId = newsRes.body.posts[0].id;
        const relNewsRes = await request(app).get(`/api/news/${targetPostId}/related?limit=3`).expect(200);
        assert.strictEqual(relNewsRes.body.meta.engine, 'js_fallback');
        assert.strictEqual(relNewsRes.body.posts.some((p) => Number(p.id) === Number(targetPostId)), false);
      }

      const starsRes = await request(app).get('/api/stars?limit=2').expect(200);
      if (starsRes.body.stars?.length >= 2) {
        const targetStarId = starsRes.body.stars[0].id;
        const relStarsRes = await request(app).get(`/api/stars/${targetStarId}/related?limit=3`).expect(200);
        assert.strictEqual(relStarsRes.body.meta.engine, 'js_fallback');
        assert.strictEqual(relStarsRes.body.stars.some((s) => Number(s.id) === Number(targetStarId)), false);
      }
    } finally {
      pythonRecommender.recommendEvents = origEvents;
      pythonRecommender.recommendNews = origNews;
      pythonRecommender.recommendStars = origStars;
    }
  });
});
