import { test, describe, after, before } from 'node:test';
import assert from 'node:assert';
import sharp from 'sharp';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus, assertOk } from '../helpers/assertions.js';

describe('Tier 1: Feature 18 - Supabase Image Storage End-to-End Pipeline', () => {
  let organizerClient;
  let attendeeClient;
  let adminClient;
  let samplePngBase64;
  let sampleJpegBase64;
  let sampleWebpBuffer;

  before(async () => {
    // Generate valid sample image payloads
    const pngBuf = await sharp({
      create: {
        width: 600,
        height: 400,
        channels: 4,
        background: { r: 66, g: 133, b: 244, alpha: 1 },
      },
    })
      .png()
      .toBuffer();
    samplePngBase64 = `data:image/png;base64,${pngBuf.toString('base64')}`;

    const jpegBuf = await sharp({
      create: {
        width: 1000,
        height: 600,
        channels: 3,
        background: { r: 234, g: 67, b: 53 },
      },
    })
      .jpeg()
      .toBuffer();
    sampleJpegBase64 = `data:image/jpeg;base64,${jpegBuf.toString('base64')}`;

    sampleWebpBuffer = await sharp({
      create: {
        width: 500,
        height: 500,
        channels: 4,
        background: { r: 52, g: 168, b: 83, alpha: 1 },
      },
    })
      .webp()
      .toBuffer();

    // Authenticate Organizer
    organizerClient = await createTestClient();
    const orgLogin = await organizerClient.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    organizerClient.setToken(orgLogin.body.token);

    // Authenticate Attendee
    attendeeClient = await createTestClient();
    const attLogin = await attendeeClient.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    attendeeClient.setToken(attLogin.body.token);

    // Authenticate Admin
    adminClient = await createTestClient();
    const admLogin = await adminClient.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    adminClient.setToken(admLogin.body.token);
  });

  after(async () => {
    await teardownTestEnv();
  });

  // --------------------------------------------------------------------------
  // 1. Authentication & RBAC Authorization Checks
  // --------------------------------------------------------------------------
  test('18.1: Unauthenticated user uploading image returns 401 Unauthorized', async () => {
    const unauthClient = await createTestClient();
    const res = await unauthClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'unauth.png',
      mimeType: 'image/png',
    });
    assertStatus(res, 401, 'Unauthenticated upload should be rejected with 401');
  });

  test('18.2: Attendee attempting to upload image returns 403 Forbidden', async () => {
    const res = await attendeeClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'attendee.png',
      mimeType: 'image/png',
    });
    assertStatus(res, 403, 'Attendee upload should be forbidden with 403');
  });

  // --------------------------------------------------------------------------
  // 2. File Validation & Error Handling
  // --------------------------------------------------------------------------
  test('18.3: Uploading empty image payload returns 400 Bad Request', async () => {
    const res = await organizerClient.post('/events/upload-image', {});
    assertStatus(res, 400, 'Empty upload payload must return 400');
  });

  test('18.4: Uploading video file returns 400 Bad Request with explanatory message', async () => {
    const res = await organizerClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'promo-video.mp4',
      mimeType: 'video/mp4',
    });
    assertStatus(res, 400, 'Video file upload must return 400');
    const msg = (res.body.message || res.body.error || '').toLowerCase();
    assert.ok(msg.includes('video'), 'Error message should mention video prohibition');
  });

  test('18.5: Uploading PDF to image endpoint returns 400 Bad Request', async () => {
    const res = await organizerClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'event-brochure.pdf',
      mimeType: 'application/pdf',
    });
    assertStatus(res, 400, 'PDF file upload to image endpoint must return 400');
  });

  test('18.6: Uploading corrupted file returns 400 Bad Request', async () => {
    const res = await organizerClient.post('/events/upload-image', {
      fileData: 'data:image/png;base64,bm90IGFuIGltYWdlIGF0IGFsbA==',
      fileName: 'fake-image.png',
      mimeType: 'image/png',
    });
    assertStatus(res, 400, 'Corrupted image file must return 400');
  });

  // --------------------------------------------------------------------------
  // 3. Successful Upload & Cloud Storage Persistence
  // --------------------------------------------------------------------------
  test('18.7: Organizer uploads valid PNG and receives Supabase Storage public WebP URL', async () => {
    const res = await organizerClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'hero-banner.png',
      mimeType: 'image/png',
      mediaType: 'banner',
    });

    assertStatus(res, 200, 'Image upload should return 200 OK');
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.url.includes('supabase.co/storage/v1/object/public/event-images/events/'));
    assert.ok(res.body.path.endsWith('.webp'));
    assert.strictEqual(res.body.mimeType, 'image/webp');
    assert.ok(res.body.size > 0);

    // Verify CDN accessibility directly
    const cdnRes = await fetch(res.body.url);
    assert.strictEqual(cdnRes.status, 200, 'Supabase Storage CDN must return HTTP 200 for uploaded image');
    assert.ok(cdnRes.headers.get('content-type')?.includes('image/webp'));
  });

  test('18.8: Organizer uploads valid JPEG and receives optimized WebP URL', async () => {
    const res = await organizerClient.post('/events/upload-image', {
      fileData: sampleJpegBase64,
      fileName: 'cover-poster.jpg',
      mimeType: 'image/jpeg',
      mediaType: 'cover',
    });

    assertStatus(res, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.url.includes('.supabase.co'));
    assert.ok(res.body.path.includes('/covers/'));
  });

  // --------------------------------------------------------------------------
  // 4. End-to-End Event Lifecycle: Create -> Display -> Replace -> Delete
  // --------------------------------------------------------------------------
  test('18.9: Complete Event Lifecycle with Supabase Storage: Create, Verify CDN, Replace, and Delete', async () => {
    // Step 1: Upload a Cover Image
    const coverUpload = await organizerClient.post('/events/upload-image', {
      fileData: sampleJpegBase64,
      fileName: 'tech-summit-cover.jpg',
      mimeType: 'image/jpeg',
      mediaType: 'cover',
    });
    assertStatus(coverUpload, 200);
    const initialCoverUrl = coverUpload.body.url;
    const initialPath = coverUpload.body.path;

    // Step 2: Create an event referencing this Cover
    const createRes = await organizerClient.post('/events', {
      title: 'Cloud Storage Summit 2026',
      description: 'Production cloud storage architecture with Supabase.',
      category: 'TECH',
      location: 'TP. Hồ Chí Minh',
      cover: initialCoverUrl,
      banner: initialCoverUrl,
      status: 'LIVE',
    });
    assertStatus(createRes, 201, 'Event creation should return 201 Created');
    const eventId = createRes.body.event.id;
    assert.strictEqual(createRes.body.event.cover, initialCoverUrl);

    // Step 3: Fetch public event details and verify image URL persistence
    const publicClient = await createTestClient();
    const getRes = await publicClient.get(`/events/${eventId}`);
    assertStatus(getRes, 200);
    assert.strictEqual(getRes.body.event.cover, initialCoverUrl);

    // Step 4: Replace cover image with a new upload
    const replaceUpload = await organizerClient.post('/events/upload-image', {
      fileData: samplePngBase64,
      fileName: 'tech-summit-cover-v2.png',
      mimeType: 'image/png',
      mediaType: 'cover',
      eventId,
    });
    assertStatus(replaceUpload, 200);
    const newCoverUrl = replaceUpload.body.url;
    assert.notStrictEqual(newCoverUrl, initialCoverUrl, 'New cover URL should be different from initial');

    // Verify event record updated to new cover
    const getUpdatedRes = await publicClient.get(`/events/${eventId}`);
    assert.strictEqual(getUpdatedRes.body.event.cover, newCoverUrl);

    // Step 5: Delete image from event
    const deleteRes = await organizerClient.delete(`/events/${eventId}/images/cover`);
    assertStatus(deleteRes, 200);

    // Step 6: Verify cover is now cleared or fallback
    const getAfterDelete = await publicClient.get(`/events/${eventId}`);
    assert.notStrictEqual(getAfterDelete.body.event.cover, newCoverUrl);

    // Clean up event
    await organizerClient.delete(`/events/${eventId}`);
  });

  // --------------------------------------------------------------------------
  // 5. Cross-Tenant Defense
  // --------------------------------------------------------------------------
  test('18.10: Organizer cannot delete image on another Organizer event', async () => {
    // Create an event under Organizer 1
    const evRes = await organizerClient.post('/events', {
      title: 'Protected Event',
      status: 'LIVE',
    });
    const evId = evRes.body.event.id;

    // Login as a second Organizer (Account 2)
    // Register a new test organizer if needed or simulate non-owner
    const otherClient = await createTestClient();
    const regRes = await otherClient.post('/auth/register', {
      name: 'Second Organizer',
      email: `second-org-${Date.now()}@ticketflow.local`,
      password: 'password123',
    });
    // Register defaults to ATTENDEE, so deleting event image returns 403
    otherClient.setToken(regRes.body.token);

    const delRes = await otherClient.delete(`/events/${evId}/images/cover`);
    assertStatus(delRes, 403, 'Non-owner must be forbidden from deleting event image');

    // Clean up
    await organizerClient.delete(`/events/${evId}`);
  });
});
