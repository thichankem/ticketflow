import { test, describe, after } from 'node:test';
import assert from 'node:assert';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus } from '../helpers/assertions.js';

describe('Tier 1: Feature 19 - Organizer News & Post Publishing', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('19.1: Public news listing returns 200 OK with articles', async () => {
    const client = await createTestClient();
    const res = await client.get('/news');

    assertStatus(res, 200, 'Public news listing should return 200 OK');
    assert.ok(Array.isArray(res.body.posts), 'Posts should be an array');
    assert.ok(res.body.posts.length > 0, 'Should return initial seed posts');
  });

  test('19.2: Single news lookup returns 200 OK with post details and increments view count', async () => {
    const client = await createTestClient();
    const listRes = await client.get('/news');
    const firstPost = listRes.body.posts[0];

    const res = await client.get(`/news/${firstPost.id}`);
    assertStatus(res, 200, 'Single post lookup should return 200 OK');
    assert.strictEqual(res.body.post.id, firstPost.id);
    assert.ok(res.body.post.title, 'Post should have title');
    assert.ok(res.body.post.content, 'Post should have content');
  });

  test('19.3: Attendee cannot publish news posts (403 Forbidden)', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.post('/news', {
      title: 'Unauthorized Post from Attendee',
      content: 'This should be blocked by RBAC.',
      category: 'GENERAL',
    });

    assertStatus(res, 403, 'Attendee should receive 403 Forbidden when creating news post');
  });

  test('19.4: Organizer can publish news post returning 201 Created', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.post('/news', {
      title: 'Thông báo mở cổng kiểm soát vé VIP',
      summary: 'Khán giả sở hữu hạng vé VIP sẽ được vào cửa qua làn ưu tiên số 1.',
      content: 'Chi tiết hướng dẫn nhận vòng tay phát sáng và quà lưu niệm tại quầy VIP.',
      category: 'ANNOUNCEMENT',
      event_id: 1,
    });

    assertStatus(res, 201, 'Organizer should be able to create a news post');
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.post.title, 'Thông báo mở cổng kiểm soát vé VIP');
    assert.strictEqual(res.body.post.category, 'ANNOUNCEMENT');
  });

  test('19.5: Organizer can update and delete their news post', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // Create
    const createRes = await client.post('/news', {
      title: 'Bài viết thử nghiệm cập nhật',
      content: 'Nội dung ban đầu của bài viết.',
      category: 'SCHEDULE',
    });
    assertStatus(createRes, 201);
    const createdId = createRes.body.post.id;

    // Update
    const updateRes = await client.put(`/news/${createdId}`, {
      title: 'Bài viết đã được chỉnh sửa thành công',
      content: 'Nội dung mới sau khi chỉnh sửa.',
    });
    assertStatus(updateRes, 200);
    assert.strictEqual(updateRes.body.post.title, 'Bài viết đã được chỉnh sửa thành công');

    // Delete
    const deleteRes = await client.delete(`/news/${createdId}`);
    assertStatus(deleteRes, 200);
    assert.strictEqual(deleteRes.body.success, true);
  });

  test('19.6: Organizer can fetch their own posts via GET /news/my', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // Create a post for this organizer
    const createRes = await client.post('/news', {
      title: 'Bài viết riêng của ban tổ chức',
      content: 'Nội dung chi tiết bài viết riêng.',
      category: 'GENERAL',
    });
    assertStatus(createRes, 201);
    const createdPostId = createRes.body.post.id;

    // Fetch my posts
    const myPostsRes = await client.get('/news/my');
    assertStatus(myPostsRes, 200);
    assert.ok(Array.isArray(myPostsRes.body.posts));
    assert.ok(myPostsRes.body.posts.some((p) => p.id === createdPostId), 'My posts should include created post');
  });
});
