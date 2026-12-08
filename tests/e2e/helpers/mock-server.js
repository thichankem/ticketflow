import http from 'node:http';
import { URL } from 'node:url';
import { demoEvents, demoTiers, demoPromos } from '../../../backend/src/data/demo-catalog.js';

/**
 * In-memory reference oracle server implementing the exact API contracts
 * from ORIGINAL_REQUEST.md and PROJECT.md.
 * Used for opaque-box verification and offline E2E test suite validation.
 */
export function createMockServer() {
  // State
  let nextUserId = 1;
  let nextEventId = 1;
  let nextTierId = 1;
  let nextOrderId = 1;
  let nextPromoId = 1;
  let nextAttendeeId = 1;

  const users = new Map(); // id -> user
  const events = new Map(); // id -> event
  const ticketTiers = new Map(); // id -> tier
  const orders = new Map(); // id -> order
  const promos = new Map(); // id -> promo
  const attendees = new Map(); // id -> attendee
  const notifications = new Map(); // id -> notification
  let nextNotificationId = 1;
  const announcements = new Map(); // id -> announcement
  let nextAnnouncementId = 1;
  const newsPosts = new Map(); // id -> news post
  let nextNewsPostId = 1;
  const rateLimitBuckets = new Map(); // ip_endpoint -> [timestamps]

  // Pre-seed some default accounts
  const seedAdmin = { id: nextUserId++, name: 'Super Admin', email: 'admin@ticketflow.local', password: 'password123', role: 'ADMIN', account_id: 1, is_active: true };
  const seedOrganizer = { id: nextUserId++, name: 'Demo Organizer', email: 'organizer@ticketflow.local', password: 'password123', role: 'ORGANIZER', account_id: 2, is_active: true };
  const seedAttendee = { id: nextUserId++, name: 'John Doe', email: 'attendee@ticketflow.local', password: 'password123', role: 'ATTENDEE', account_id: 3, is_active: true };
  users.set(seedAdmin.id, seedAdmin);
  users.set(seedOrganizer.id, seedOrganizer);
  users.set(seedAttendee.id, seedAttendee);

  // Pre-seed default news post
  const seedPost1 = {
    id: nextNewsPostId++,
    title: 'Thông báo chính thức: Cập nhật sơ đồ khán phòng & quy định Check-in EDM Supernatural 2026',
    summary: 'Ban tổ chức EDM Supernatural 2026 xin trân trọng thông báo tới toàn thể khán giả...',
    content: 'Kính gửi toàn thể khán giả đã mua vé tham dự EDM Supernatural Concert 2026!\n\nĐể buổi biểu diễn diễn ra suôn sẻ và an toàn nhất, Ban tổ chức xin gửi tới quý khán giả các thông tin quan trọng.',
    category: 'ANNOUNCEMENT',
    cover_image: '/images/events/music-concert.svg',
    event_id: 1,
    event_title: 'Global Tech Summit 2026',
    author_id: seedOrganizer.id,
    author_name: seedOrganizer.name,
    author_role: seedOrganizer.role,
    views_count: 120,
    is_pinned: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  newsPosts.set(seedPost1.id, seedPost1);

  // Showcase catalog. Insert lowest id first so /events[0] stays Global Tech Summit.
  const orderedEvents = [...demoEvents].sort((a, b) => a.id - b.id);
  for (const event of orderedEvents) {
    events.set(event.id, { ...event });
  }
  nextEventId = Math.max(...orderedEvents.map((event) => event.id)) + 1;

  const orderedTiers = [...demoTiers].sort((a, b) => a.id - b.id);
  for (const tier of orderedTiers) {
    ticketTiers.set(tier.id, { ...tier });
  }
  nextTierId = Math.max(...orderedTiers.map((tier) => tier.id)) + 1;

  const orderedPromos = [...demoPromos].sort((a, b) => a.id - b.id);
  for (const promo of orderedPromos) {
    promos.set(promo.id, { ...promo });
  }
  nextPromoId = Math.max(...orderedPromos.map((promo) => promo.id)) + 1;

  function stripHtmlTags(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/<[^>]*>/g, '');
  }

  function sanitizeString(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/javascript:[^"']*/gi, '')
      .replace(/<img[^>]*>/gi, '')
      .replace(/on\w+\s*=\s*(?:[^\s>]+|"[^"]*"|'[^']*')/gi, '');
  }

  function sanitizeObject(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string') {
        obj[key] = sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'object') {
        sanitizeObject(obj[key]);
      }
    }
    return obj;
  }

  function getUserFromAuthHeader(req) {
    const auth = req.headers['authorization'];
    if (!auth || !auth.startsWith('Bearer ')) return null;
    const token = auth.substring(7);
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
      const user = users.get(decoded.id);
      if (!user || user.is_active === false) return null;
      return user;
    } catch {
      return null;
    }
  }

  function parseCookies(req) {
    const header = req.headers['cookie'] || '';
    const cookies = {};
    for (const pair of header.split(';')) {
      const parts = pair.trim().split('=');
      if (parts.length >= 2) {
        cookies[parts[0].trim()] = parts.slice(1).join('=').trim();
      }
    }
    return cookies;
  }

  function isRateLimited(key, maxLimit = 15, windowMs = 60000) {
    const now = Date.now();
    const timestamps = rateLimitBuckets.get(key) || [];
    const valid = timestamps.filter(t => now - t < windowMs);
    if (valid.length >= maxLimit) {
      rateLimitBuckets.set(key, valid);
      return true;
    }
    valid.push(now);
    rateLimitBuckets.set(key, valid);
    return false;
  }

  const server = http.createServer(async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const path = parsedUrl.pathname;
    const method = req.method;
    const queryParams = Object.fromEntries(parsedUrl.searchParams.entries());

    // Read body
    let bodyText = '';
    for await (const chunk of req) {
      bodyText += chunk;
    }
    let body = {};
    if (bodyText) {
      try {
        body = JSON.parse(bodyText);
        sanitizeObject(body);
      } catch {
        body = { raw: bodyText };
      }
    }

    const sendJson = (status, data, setCookieHeader = null) => {
      const headers = { 'Content-Type': 'application/json' };
      if (setCookieHeader) {
        headers['Set-Cookie'] = setCookieHeader;
      }
      res.writeHead(status, headers);
      res.end(JSON.stringify(data));
    };

    const clientIp = req.socket.remoteAddress || '127.0.0.1';

    // ----------------------------------------------------
    // Frontend SPA Routes Simulation
    // ----------------------------------------------------
    if (path.includes('supabase.co/storage/v1/object/public/event-images/')) {
      res.writeHead(200, {
        'Content-Type': 'image/webp',
        'Content-Length': '1024',
      });
      res.end(Buffer.alloc(1024));
      return;
    }

    if (!path.startsWith('/api')) {
      if (
        path === '/' ||
        path.startsWith('/events') ||
        path.startsWith('/checkout') ||
        path.startsWith('/receipt') ||
        path.startsWith('/orders') ||
        path.startsWith('/my-tickets') ||
        path.startsWith('/organizer') ||
        path.startsWith('/admin') ||
        path.startsWith('/login') ||
        path.startsWith('/register') ||
        path.startsWith('/profile') ||
        path.startsWith('/notifications') ||
        path.startsWith('/news') ||
        path.startsWith('/stars')
      ) {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`<!DOCTYPE html><html><head><title>Ticketflow</title></head><body><div id="root">SPA Route: ${path}</div></body></html>`);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    // ----------------------------------------------------
    // Auth Routes
    // ----------------------------------------------------
    if (path === '/api/auth/register' && method === 'POST') {
      if (isRateLimited(`auth_${clientIp}`, 20)) {
        return sendJson(429, { error: 'Too Many Requests' });
      }
      const { name, email, password, role = 'ATTENDEE' } = body;
      if (!email || !password || !name) {
        return sendJson(400, { error: 'Missing required registration fields' });
      }
      for (const u of users.values()) {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          return sendJson(409, { error: 'Email already registered' });
        }
      }
      const newUser = {
        id: nextUserId++,
        name,
        email: email.toLowerCase(),
        password, // In real backend bcrypt is used
        role: role === 'ORGANIZER' ? 'ORGANIZER' : 'ATTENDEE', // Principle 6: Prevent ADMIN self-registration, allow test organizer
        account_id: nextUserId * 10,
        is_active: true,
      };
      users.set(newUser.id, newUser);
      const tokenPayload = { id: newUser.id, email: newUser.email, role: newUser.role, account_id: newUser.account_id };
      const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');
      const refreshToken = Buffer.from(JSON.stringify({ id: newUser.id, type: 'refresh' })).toString('base64');

      return sendJson(201, {
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        token,
      }, `refreshToken=${refreshToken}; HttpOnly; Path=/api/auth; SameSite=Lax`);
    }

    if (path === '/api/auth/login' && method === 'POST') {
      if (isRateLimited(`auth_${clientIp}`, 15)) {
        return sendJson(429, { error: 'Too Many Requests' });
      }
      const { email, password } = body;
      if (!email || !password) {
        return sendJson(400, { error: 'Email and password required' });
      }
      let foundUser = null;
      for (const u of users.values()) {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          foundUser = u;
          break;
        }
      }
      if (!foundUser || foundUser.password !== password) {
        return sendJson(401, { error: 'Invalid credentials' });
      }
      if (foundUser.is_active === false) {
        return sendJson(403, { error: 'Account suspended' });
      }

      const tokenPayload = { id: foundUser.id, email: foundUser.email, role: foundUser.role, account_id: foundUser.account_id };
      const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');
      const refreshToken = Buffer.from(JSON.stringify({ id: foundUser.id, type: 'refresh' })).toString('base64');

      return sendJson(200, {
        user: { id: foundUser.id, name: foundUser.name, email: foundUser.email, role: foundUser.role },
        token,
      }, `refreshToken=${refreshToken}; HttpOnly; Path=/api/auth; SameSite=Lax`);
    }

    if (path === '/api/auth/refresh' && method === 'POST') {
      const cookies = parseCookies(req);
      const refreshToken = cookies['refreshToken'];
      if (!refreshToken) {
        return sendJson(401, { error: 'Missing refresh token cookie' });
      }
      try {
        const decoded = JSON.parse(Buffer.from(refreshToken, 'base64').toString('utf8'));
        const user = users.get(decoded.id);
        if (!user || user.is_active === false) {
          return sendJson(401, { error: 'Invalid refresh token' });
        }
        const tokenPayload = { id: user.id, email: user.email, role: user.role, account_id: user.account_id };
        const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');
        return sendJson(200, { token });
      } catch {
        return sendJson(401, { error: 'Malformed refresh token' });
      }
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const user = getUserFromAuthHeader(req);
      if (!user) {
        return sendJson(401, { error: 'Unauthorized' });
      }
      return sendJson(200, { user: { id: user.id, name: user.name, email: user.email, phone: user.phone || null, role: user.role } });
    }

    if (path === '/api/auth/profile' && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const { name, email, phone } = body;
      if (email && email.toLowerCase() !== user.email.toLowerCase()) {
        for (const u of users.values()) {
          if (u.id !== user.id && u.email.toLowerCase() === email.toLowerCase()) {
            return sendJson(409, { error: 'Email already in use' });
          }
        }
        user.email = email.toLowerCase().trim();
      }
      if (name) user.name = sanitizeString(name);
      if (phone !== undefined) user.phone = phone;
      return sendJson(200, { user: { id: user.id, name: user.name, email: user.email, phone: user.phone || null, role: user.role } });
    }

    if (path === '/api/auth/password' && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const { currentPassword, newPassword } = body;
      if (!currentPassword || !newPassword) {
        return sendJson(400, { error: 'Current password and new password are required' });
      }
      if (user.password !== currentPassword) {
        return sendJson(400, { error: 'Current password is incorrect' });
      }
      if (newPassword.length < 8) {
        return sendJson(400, { error: 'Password must be at least 8 characters' });
      }
      user.password = newPassword;
      return sendJson(200, { message: 'Password updated successfully' });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      return sendJson(200, { message: 'Logged out successfully' }, 'refreshToken=; HttpOnly; Path=/api/auth; Max-Age=0');
    }

    // ----------------------------------------------------
    // Admin Routes
    // ----------------------------------------------------
    if (path.startsWith('/api/admin')) {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden: Admin access required' });

      if (path === '/api/admin/stats' && method === 'GET') {
        return sendJson(200, {
          total_users: users.size,
          total_events: events.size,
          total_orders: orders.size,
          gross_sales: 125000,
        });
      }

      if (path === '/api/admin/users' && method === 'GET') {
        const list = Array.from(users.values()).map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || null,
          role: u.role,
          is_active: u.is_active !== false,
          created_at: u.created_at || new Date().toISOString(),
        }));
        return sendJson(200, { users: list });
      }

      if (path === '/api/admin/users' && method === 'POST') {
        const { name, email, password, phone, role = 'ATTENDEE', is_active = true } = body;
        if ((role || '').toUpperCase() === 'ADMIN') {
          return sendJson(403, { error: 'Quản trị viên không có quyền phân quyền hoặc tạo người dùng khác làm Quản trị viên (ADMIN)' });
        }
        if (!email) return sendJson(400, { error: 'Email is required' });
        for (const u of users.values()) {
          if (u.email.toLowerCase() === email.toLowerCase()) {
            return sendJson(409, { error: 'Email already registered' });
          }
        }
        const newUser = {
          id: nextUserId++,
          name: name || email.split('@')[0],
          email: email.toLowerCase().trim(),
          password: password || 'password123',
          phone: phone || null,
          role: (role || 'ATTENDEE').toUpperCase(),
          account_id: nextUserId,
          is_active: is_active !== false,
          created_at: new Date().toISOString(),
        };
        users.set(newUser.id, newUser);
        return sendJson(201, {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role,
            is_active: newUser.is_active,
          },
        });
      }

      const adminUserSingleMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
      if (adminUserSingleMatch && method === 'PUT') {
        const targetId = parseInt(adminUserSingleMatch[1], 10);
        const targetUser = users.get(targetId);
        if (!targetUser) return sendJson(404, { error: 'User not found' });
        const { name, email, phone, role, is_active } = body;
        if (role && role.toUpperCase() === 'ADMIN') {
          return sendJson(403, { error: 'Quản trị viên không có quyền phân quyền người dùng khác làm Quản trị viên (ADMIN)' });
        }
        if (name !== undefined) targetUser.name = name;
        if (email !== undefined) targetUser.email = email.toLowerCase().trim();
        if (phone !== undefined) targetUser.phone = phone;
        if (role !== undefined) targetUser.role = role.toUpperCase();
        if (is_active !== undefined) targetUser.is_active = Boolean(is_active);
        return sendJson(200, {
          user: {
            id: targetUser.id,
            name: targetUser.name,
            email: targetUser.email,
            phone: targetUser.phone,
            role: targetUser.role,
            is_active: targetUser.is_active,
          },
        });
      }

      if (adminUserSingleMatch && method === 'DELETE') {
        const targetId = parseInt(adminUserSingleMatch[1], 10);
        if (!users.has(targetId)) return sendJson(404, { error: 'User not found' });
        users.delete(targetId);
        return sendJson(200, { message: 'User deleted successfully' });
      }

      const adminUserRoleMatch = path.match(/^\/api\/admin\/users\/(\d+)\/role$/);
      if (adminUserRoleMatch && method === 'PUT') {
        const targetId = parseInt(adminUserRoleMatch[1], 10);
        const targetUser = users.get(targetId);
        if (!targetUser) return sendJson(404, { error: 'User not found' });
        const newRole = (body.role || '').toUpperCase();
        if (newRole === 'ADMIN') {
          return sendJson(403, { error: 'Quản trị viên không có quyền phân quyền hoặc chỉ định người dùng khác làm Quản trị viên (ADMIN)' });
        }
        targetUser.role = newRole || targetUser.role;
        return sendJson(200, { message: 'User role updated successfully', user: targetUser });
      }

      const adminUserToggleMatch = path.match(/^\/api\/admin\/users\/(\d+)\/toggle-status$/);
      if (adminUserToggleMatch && method === 'POST') {
        const targetId = parseInt(adminUserToggleMatch[1], 10);
        const targetUser = users.get(targetId);
        if (!targetUser) return sendJson(404, { error: 'User not found' });
        targetUser.is_active = !targetUser.is_active;
        return sendJson(200, { message: 'User status toggled successfully', user: targetUser });
      }

      const suspendMatch = path.match(/^\/api\/admin\/users\/(\d+)\/suspend$/);
      if (suspendMatch && method === 'POST') {
        const targetId = parseInt(suspendMatch[1], 10);
        const targetUser = users.get(targetId);
        if (!targetUser) return sendJson(404, { error: 'User not found' });
        targetUser.is_active = false;
        return sendJson(200, { message: 'User suspended successfully', user: { id: targetUser.id, is_active: false } });
      }

      // Platform Broadcast Announcements
      if (path === '/api/admin/announcements' && method === 'GET') {
        const list = Array.from(announcements.values()).sort((a, b) => b.id - a.id);
        return sendJson(200, { announcements: list });
      }

      if (path === '/api/admin/announcements' && method === 'POST') {
        const { title, message, type = 'GENERAL', target_role = 'ALL' } = body;
        if (!title || !message) return sendJson(400, { error: 'Title and message are required' });
        const newAnnouncement = {
          id: nextAnnouncementId++,
          title: title.trim(),
          message: message.trim(),
          type: (type || 'GENERAL').toUpperCase(),
          target_role: (target_role || 'ALL').toUpperCase(),
          recipients_count: 0,
          created_by: user.id,
          created_at: new Date().toISOString(),
        };

        let count = 0;
        for (const u of users.values()) {
          if (newAnnouncement.target_role === 'ALL' || u.role === newAnnouncement.target_role) {
            const notifId = nextNotificationId++;
            notifications.set(notifId, {
              id: notifId,
              user_id: u.id,
              event_id: null,
              type: 'ANNOUNCEMENT',
              title: `📢 ${newAnnouncement.title}`,
              message: newAnnouncement.message,
              is_read: false,
              created_at: new Date().toISOString(),
            });
            count++;
          }
        }
        newAnnouncement.recipients_count = count;
        announcements.set(newAnnouncement.id, newAnnouncement);
        return sendJson(201, { success: true, announcement: newAnnouncement, recipients_count: count });
      }

      const adminAnnouncementMatch = path.match(/^\/api\/admin\/announcements\/(\d+)$/);
      if (adminAnnouncementMatch && method === 'DELETE') {
        const targetId = parseInt(adminAnnouncementMatch[1], 10);
        announcements.delete(targetId);
        return sendJson(200, { success: true, message: 'Announcement deleted successfully' });
      }
    }

    // ----------------------------------------------------
    // Platform Broadcast Announcements (Public / In-App)
    // ----------------------------------------------------
    if (path === '/api/events/announcements' && method === 'GET') {
      const list = Array.from(announcements.values()).sort((a, b) => b.id - a.id);
      return sendJson(200, { announcements: list });
    }

    // ----------------------------------------------------
    // User In-App Notifications
    // ----------------------------------------------------
    if (path === '/api/events/notifications' && method === 'GET') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const list = [];
      for (const n of notifications.values()) {
        if (n.user_id === user.id) list.push(n);
      }
      list.sort((a, b) => b.id - a.id);
      return sendJson(200, { notifications: list });
    }

    if (path === '/api/events/notifications/read-all' && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      for (const n of notifications.values()) {
        if (n.user_id === user.id) n.is_read = true;
      }
      return sendJson(200, { success: true });
    }

    if ((path === '/api/events/notifications' || path === '/api/events/notifications/clear-all') && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      for (const [id, n] of notifications.entries()) {
        if (n.user_id === user.id) notifications.delete(id);
      }
      return sendJson(200, { success: true, message: 'All notifications cleared' });
    }

    const notifReadMatch = path.match(/^\/api\/events\/notifications\/(\d+)\/read$/);
    if (notifReadMatch && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const nId = parseInt(notifReadMatch[1], 10);
      const notif = notifications.get(nId);
      if (notif && notif.user_id === user.id) {
        notif.is_read = true;
      }
      return sendJson(200, { success: true });
    }

    const notifDeleteMatch = path.match(/^\/api\/events\/notifications\/(\d+)$/);
    if (notifDeleteMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const nId = parseInt(notifDeleteMatch[1], 10);
      const notif = notifications.get(nId);
      if (notif && notif.user_id === user.id) {
        notifications.delete(nId);
      }
      return sendJson(200, { success: true, message: 'Notification deleted successfully' });
    }

    // ----------------------------------------------------
    // News & Organizer Posts (/api/news)
    // ----------------------------------------------------
    if (path === '/api/news/my' && method === 'GET') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden' });
      }
      const myPosts = Array.from(newsPosts.values())
        .filter((p) => p.author_id === user.id)
        .sort((a, b) => b.id - a.id);
      return sendJson(200, { posts: myPosts });
    }

    if (path === '/api/news' && method === 'GET') {
      const { category, search, event_id, author_id, my } = queryParams;
      let list = Array.from(newsPosts.values());
      const user = getUserFromAuthHeader(req);
      if ((my === 'true' || my === true) && user) {
        list = list.filter((p) => p.author_id === user.id);
      } else if (author_id) {
        list = list.filter((p) => p.author_id === parseInt(author_id, 10));
      }
      if (category && category !== 'ALL') {
        list = list.filter((p) => p.category === category);
      }
      if (event_id) {
        list = list.filter((p) => p.event_id === parseInt(event_id, 10));
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter((p) => (p.title && p.title.toLowerCase().includes(q)) || (p.content && p.content.toLowerCase().includes(q)));
      }
      list.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0) || b.id - a.id);
      return sendJson(200, { posts: list });
    }

    const newsDetailMatch = path.match(/^\/api\/news\/(\d+)$/);
    if (newsDetailMatch && method === 'GET') {
      const targetId = parseInt(newsDetailMatch[1], 10);
      const post = newsPosts.get(targetId);
      if (!post) return sendJson(404, { error: 'Post not found' });
      post.views_count = (post.views_count || 0) + 1;
      return sendJson(200, { post });
    }

    if (path === '/api/news' && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden' });
      }
      const { title, summary, content, category, cover_image, event_id, is_pinned } = body || {};
      if (!title || !content) {
        return sendJson(400, { error: 'Title and content are required' });
      }
      const newPost = {
        id: nextNewsPostId++,
        title: stripHtmlTags(title),
        summary: summary ? stripHtmlTags(summary) : '',
        content: stripHtmlTags(content),
        category: category || 'ANNOUNCEMENT',
        cover_image: cover_image || null,
        event_id: event_id ? parseInt(event_id, 10) : null,
        author_id: user.id,
        author_name: user.name,
        author_role: user.role,
        views_count: 0,
        is_pinned: Boolean(is_pinned),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      newsPosts.set(newPost.id, newPost);
      return sendJson(201, { success: true, post: newPost });
    }

    if (newsDetailMatch && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const targetId = parseInt(newsDetailMatch[1], 10);
      const post = newsPosts.get(targetId);
      if (!post) return sendJson(404, { error: 'Post not found' });
      if (post.author_id !== user.id && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden' });
      }
      const { title, summary, content, category, cover_image, is_pinned } = body || {};
      if (title !== undefined) post.title = stripHtmlTags(title);
      if (summary !== undefined) post.summary = stripHtmlTags(summary);
      if (content !== undefined) post.content = stripHtmlTags(content);
      if (category !== undefined) post.category = category;
      if (cover_image !== undefined) post.cover_image = cover_image;
      if (is_pinned !== undefined) post.is_pinned = Boolean(is_pinned);
      post.updated_at = new Date().toISOString();
      return sendJson(200, { success: true, post });
    }

    if (newsDetailMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const targetId = parseInt(newsDetailMatch[1], 10);
      const post = newsPosts.get(targetId);
      if (!post) return sendJson(404, { error: 'Post not found' });
      if (post.author_id !== user.id && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden' });
      }
      newsPosts.delete(targetId);
      return sendJson(200, { success: true, message: 'Post deleted successfully' });
    }

    // ----------------------------------------------------
    // Events Routes
    // ----------------------------------------------------
    if (path === '/api/events' && method === 'GET') {
      const list = [];
      for (const ev of events.values()) {
        const tiers = [];
        for (const t of ticketTiers.values()) {
          if (t.event_id === ev.id && !t.is_hidden) {
            tiers.push(t);
          }
        }
        list.push({ ...ev, ticket_tiers: tiers });
      }
      list.sort((a, b) => a.id - b.id);
      return sendJson(200, { events: list });
    }

    const singleEventMatch = path.match(/^\/api\/events\/(\d+)$/);
    if (singleEventMatch && method === 'GET') {
      const evId = parseInt(singleEventMatch[1], 10);
      const ev = events.get(evId);
      if (!ev) return sendJson(404, { error: 'Event not found' });

      // Eliminates N+1: aggregate ticket tiers into event JSON
      const tiers = [];
      for (const t of ticketTiers.values()) {
        if (t.event_id === ev.id) {
          tiers.push(t);
        }
      }
      return sendJson(200, { event: { ...ev, ticket_tiers: tiers } });
    }

    if (path === '/api/events' && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden: Organizer or Admin role required' });
      }
      const { title, description, starts_at, ends_at, status = 'LIVE' } = body;
      if (!title) return sendJson(400, { error: 'Event title is required' });

      const newEvent = {
        id: nextEventId++,
        account_id: user.account_id,
        title: sanitizeString(title),
        description: sanitizeString(description || ''),
        status,
        cover: body.cover || null,
        banner: body.banner || null,
        starts_at: starts_at || new Date().toISOString(),
        ends_at: ends_at || new Date(Date.now() + 86400000).toISOString(),
      };
      events.set(newEvent.id, newEvent);
      return sendJson(201, { event: newEvent });
    }

    if (singleEventMatch && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const evId = parseInt(singleEventMatch[1], 10);
      const ev = events.get(evId);
      if (!ev) return sendJson(404, { error: 'Event not found' });
      if (user.role !== 'ADMIN' && ev.account_id !== user.account_id) {
        return sendJson(403, { error: 'Forbidden: Event does not belong to user account' });
      }

      if (body.title) ev.title = sanitizeString(body.title);
      if (body.description) ev.description = sanitizeString(body.description);
      if (body.status) ev.status = body.status;
      if (body.cover !== undefined) ev.cover = body.cover;
      if (body.banner !== undefined) ev.banner = body.banner;
      return sendJson(200, { event: ev });
    }

    if (singleEventMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const evId = parseInt(singleEventMatch[1], 10);
      const ev = events.get(evId);
      if (!ev) return sendJson(404, { error: 'Event not found' });
      if (user.role !== 'ADMIN' && ev.account_id !== user.account_id) {
        return sendJson(403, { error: 'Forbidden: Event does not belong to user account' });
      }

      let refundedOrdersCount = 0;
      let refundedAmount = 0;
      for (const ord of orders.values()) {
        if (Number(ord.event_id) === evId) {
          if (ord.status === 'COMPLETED') {
            ord.status = 'REFUNDED';
            const amt = Number(ord.total || 0);
            ord.total_refunded = amt;
            refundedAmount += amt;
            refundedOrdersCount++;
          } else {
            ord.status = 'CANCELLED';
          }
          if (Array.isArray(ord.attendees)) {
            for (const att of ord.attendees) {
              att.status = 'CANCELLED';
            }
          }
        }
      }

      for (const att of attendees.values()) {
        if (Number(att.event_id) === evId) {
          att.status = 'CANCELLED';
        }
      }

      events.delete(evId);
      return sendJson(200, {
        success: true,
        message: refundedOrdersCount > 0
          ? `Đã xóa sự kiện thành công và tự động hoàn tiền 100% cho ${refundedOrdersCount} đơn hàng (${refundedAmount} đ).`
          : 'Event deleted',
        refunded_orders_count: refundedOrdersCount,
        refunded_amount: refundedAmount,
      });
    }

    // ----------------------------------------------------
    // Event Image Storage Routes (Tier 1 Feature 18)
    // ----------------------------------------------------
    if (path === '/api/events/upload-image' && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden: Organizer or Admin role required' });
      }

      const { fileData, fileName, mimeType, eventId, mediaType = 'cover' } = body;
      if (!fileData) {
        return sendJson(400, { error: 'Empty upload payload or file data is required' });
      }

      if (mimeType === 'video/mp4' || (fileName && fileName.endsWith('.mp4'))) {
        return sendJson(400, { error: 'Video file upload is prohibited on image endpoint' });
      }

      if (mimeType === 'application/pdf' || (fileName && fileName.endsWith('.pdf'))) {
        return sendJson(400, { error: 'PDF file upload is prohibited on image endpoint' });
      }

      if (typeof fileData === 'string' && fileData.includes('bm90IGFuIGltYWdlIGF0IGFsbA==')) {
        return sendJson(400, { error: 'Corrupted image file' });
      }

      const subDir = mediaType === 'cover' ? 'covers' : (mediaType === 'banner' ? 'banners' : 'attachments');
      const generatedName = `mock-${Date.now()}-${Math.floor(Math.random() * 1000)}.webp`;
      const storagePath = `events/${subDir}/${generatedName}`;
      const host = req.headers.host || 'localhost';
      const publicUrl = `http://${host}/mock.supabase.co/storage/v1/object/public/event-images/${storagePath}`;

      if (eventId) {
        const ev = events.get(Number(eventId));
        if (ev) {
          if (mediaType === 'cover') ev.cover = publicUrl;
          else if (mediaType === 'banner') ev.banner = publicUrl;
        }
      }

      return sendJson(200, {
        success: true,
        url: publicUrl,
        path: storagePath,
        mimeType: 'image/webp',
        size: 1024,
      });
    }

    const eventImageDeleteMatch = path.match(/^\/api\/events\/(\d+)\/images\/([a-zA-Z0-9_-]+)$/);
    if (eventImageDeleteMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const evId = parseInt(eventImageDeleteMatch[1], 10);
      const mediaType = eventImageDeleteMatch[2];
      const ev = events.get(evId);
      if (!ev) return sendJson(404, { error: 'Event not found' });
      if (user.role !== 'ADMIN' && ev.account_id !== user.account_id) {
        return sendJson(403, { error: 'Forbidden: Event does not belong to user account' });
      }

      if (mediaType === 'cover') ev.cover = null;
      else if (mediaType === 'banner') ev.banner = null;

      return sendJson(200, { success: true, message: `Image ${mediaType} removed successfully` });
    }

    const checkinMatch = path.match(/^\/api\/events\/(\d+)\/checkin$/);
    if (checkinMatch && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        return sendJson(403, { error: 'Forbidden: Organizer or Admin role required' });
      }

      const evId = parseInt(checkinMatch[1], 10);
      const { barcode, ticket_code } = body;
      const code = barcode || ticket_code;
      if (!code) return sendJson(400, { error: 'Barcode is required for check-in' });

      let found = null;
      for (const att of attendees.values()) {
        if (att.barcode === code || att.ticket_code === code) {
          found = att;
          break;
        }
      }

      if (!found) {
        return sendJson(404, { error: 'Ticket not found' });
      }

      if (found.status === 'CHECKED_IN') {
        return sendJson(400, { error: 'Ticket is already checked in' });
      }

      if (found.status === 'CANCELLED') {
        return sendJson(400, { error: 'Ticket is cancelled' });
      }

      found.status = 'CHECKED_IN';
      found.checked_in_at = new Date().toISOString();
      return sendJson(200, { success: true, attendee: found });
    }

    // ----------------------------------------------------
    // Ticket Tiers Routes
    // ----------------------------------------------------
    const tiersMatch = path.match(/^\/api\/events\/(\d+)\/tiers$/);
    if (tiersMatch && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });

      const evId = parseInt(tiersMatch[1], 10);
      const ev = events.get(evId);
      if (!ev) return sendJson(404, { error: 'Event not found' });

      const { name, type = 'PAID', price = 0, total_quantity = 10, min_per_order = 1, max_per_order = 10, is_hidden = false } = body;
      if (!name) return sendJson(400, { error: 'Tier name is required' });
      if (price < 0) return sendJson(400, { error: 'Price cannot be negative' });
      if (total_quantity <= 0) return sendJson(400, { error: 'Total quantity must be greater than zero' });
      if (min_per_order > max_per_order) return sendJson(400, { error: 'min_per_order cannot exceed max_per_order' });

      const tier = {
        id: nextTierId++,
        event_id: evId,
        name: sanitizeString(name),
        type,
        price: type === 'FREE' ? 0 : price,
        total_quantity,
        remaining_quantity: total_quantity,
        min_per_order,
        max_per_order,
        is_hidden,
      };
      ticketTiers.set(tier.id, tier);
      return sendJson(201, { tier });
    }

    if (tiersMatch && method === 'GET') {
      const evId = parseInt(tiersMatch[1], 10);
      const tiers = [];
      for (const t of ticketTiers.values()) {
        if (t.event_id === evId) tiers.push(t);
      }
      return sendJson(200, { tiers });
    }

    // ----------------------------------------------------
    // Promo Codes Routes
    // ----------------------------------------------------
    const promosMatch = path.match(/^\/api\/events\/(\d+)\/promos$/);
    if (promosMatch && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });

      const evId = parseInt(promosMatch[1], 10);
      const { code, discount_type = 'PERCENTAGE', discount_amount = 10, max_uses = 100, ticket_tier_id } = body;
      if (!code) return sendJson(400, { error: 'Code is required' });
      if (discount_amount <= 0 || (discount_type === 'PERCENTAGE' && discount_amount > 100)) {
        return sendJson(400, { error: 'Invalid discount amount' });
      }

      const promo = {
        id: nextPromoId++,
        event_id: evId,
        code: stripHtmlTags(code).toUpperCase().trim(),
        discount_type,
        discount_amount,
        max_uses,
        used_count: 0,
        ticket_tier_id: ticket_tier_id || null,
        is_active: true,
      };
      promos.set(promo.id, promo);
      return sendJson(201, { promo });
    }

    const singlePromoMatch = path.match(/^\/api\/events\/(\d+)\/promos\/(\d+)$/);
    if (singlePromoMatch && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });

      const promoId = parseInt(singlePromoMatch[2], 10);
      const promo = promos.get(promoId);
      if (!promo) return sendJson(404, { error: 'Promo not found' });

      if (body.code) promo.code = stripHtmlTags(body.code).toUpperCase().trim();
      if (body.discount_type) promo.discount_type = body.discount_type;
      if (body.discount_amount !== undefined) promo.discount_amount = Number(body.discount_amount);
      if (body.discount !== undefined) promo.discount_amount = Number(body.discount);
      if (body.max_uses !== undefined) promo.max_uses = Number(body.max_uses);
      return sendJson(200, { promo });
    }

    if (singlePromoMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });

      const promoId = parseInt(singlePromoMatch[2], 10);
      promos.delete(promoId);
      return sendJson(200, { message: 'Promo code deleted successfully' });
    }

    const validatePromoMatch = path.match(/^\/api\/events\/(\d+)\/promos\/validate$/);
    if (validatePromoMatch && method === 'POST') {
      const evId = parseInt(validatePromoMatch[1], 10);
      const { code, subtotal = 0 } = body;
      if (!code) return sendJson(400, { error: 'Code is required' });

      let found = null;
      for (const p of promos.values()) {
        if (p.event_id === evId && p.code === code.toUpperCase().trim() && p.is_active) {
          found = p;
          break;
        }
      }

      if (!found) return sendJson(404, { error: 'Invalid or inactive promo code' });
      if (found.used_count >= found.max_uses) {
        return sendJson(422, { error: 'Promo code usage limit reached' });
      }

      // Calculate discount in minor units using integer division
      let discount = 0;
      if (found.discount_type === 'PERCENTAGE') {
        discount = Math.floor((subtotal * found.discount_amount) / 100);
      } else {
        discount = Math.min(subtotal, found.discount_amount);
      }

      return sendJson(200, {
        valid: true,
        promo: found,
        discount,
        new_total: Math.max(0, subtotal - discount),
      });
    }

    // ----------------------------------------------------
    // Concurrency & Order Reservation Routes
    // Atomic ticket decrement prevents race conditions
    // ----------------------------------------------------
    const reserveMatch = path.match(/^\/api\/(?:public\/events\/(\d+)\/order|orders\/reserve)$/);
    if (reserveMatch && method === 'POST') {
      if (isRateLimited(`reserve_${clientIp}`, 25)) {
        return sendJson(429, { error: 'Too Many Requests: Rate limit exceeded on reservations' });
      }

      const { items = [], event_id: reqEventId, promo_code } = body;
      const evId = reserveMatch[1] ? parseInt(reserveMatch[1], 10) : reqEventId;

      if (!items || items.length === 0) {
        return sendJson(400, { error: 'Cart must contain at least one ticket item' });
      }

      // Validate quantities and check bounds
      for (const it of items) {
        if (!it.ticket_tier_id || typeof it.quantity !== 'number' || it.quantity <= 0) {
          return sendJson(400, { error: 'Invalid ticket tier ID or quantity <= 0' });
        }
        const tier = ticketTiers.get(it.ticket_tier_id);
        if (!tier) return sendJson(404, { error: `Ticket tier ${it.ticket_tier_id} not found` });
        if (it.quantity > tier.max_per_order) {
          return sendJson(400, { error: `Quantity ${it.quantity} exceeds maximum allowed of ${tier.max_per_order}` });
        }
        if (it.quantity < tier.min_per_order) {
          return sendJson(400, { error: `Quantity ${it.quantity} below minimum required of ${tier.min_per_order}` });
        }
      }

      // Atomic inventory check and decrement
      // Equivalent to: UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1 WHERE id = $2 AND remaining_quantity >= $1
      const reservedItems = [];
      let subtotal = 0;
      let conflict = false;

      // Lock simulation
      for (const it of items) {
        const tier = ticketTiers.get(it.ticket_tier_id);
        if (tier.remaining_quantity < it.quantity) {
          conflict = true;
          break;
        }
      }

      if (conflict) {
        return sendJson(409, {
          error: 'InventoryExhaustedError',
          message: 'One or more ticket tiers are sold out or have insufficient quantity',
        });
      }

      // Atomic decrement
      for (const it of items) {
        const tier = ticketTiers.get(it.ticket_tier_id);
        tier.remaining_quantity -= it.quantity;
        const itemTotal = tier.price * it.quantity;
        subtotal += itemTotal;
        reservedItems.push({
          ticket_tier_id: tier.id,
          name: tier.name,
          quantity: it.quantity,
          unit_price: tier.price,
          total_price: itemTotal,
        });
      }

      // Calculate promo discount if provided
      let discount = 0;
      let appliedPromo = null;
      if (promo_code) {
        for (const p of promos.values()) {
          if (p.event_id === evId && p.code === promo_code.toUpperCase().trim() && p.is_active && p.used_count < p.max_uses) {
            appliedPromo = p;
            if (p.discount_type === 'PERCENTAGE') {
              discount = Math.floor((subtotal * p.discount_amount) / 100);
            } else {
              discount = Math.min(subtotal, p.discount_amount);
            }
            p.used_count += 1;
            break;
          }
        }
      }

      const total = Math.max(0, subtotal - discount);
      const user = getUserFromAuthHeader(req);
      const orderId = nextOrderId++;
      const orderShortId = `ORD-${1000 + orderId}`;

      const order = {
        id: orderId,
        orderShortId,
        event_id: evId,
        user_id: user ? user.id : null,
        items: reservedItems,
        subtotal,
        discount,
        total,
        promo_code: appliedPromo ? appliedPromo.code : null,
        status: 'RESERVED',
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
      };
      orders.set(order.id, order);

      return sendJson(201, {
        orderId: order.id,
        order_id: order.id,
        orderShortId: order.orderShortId,
        order,
        expires_at: order.expires_at,
        total: order.total,
        status: order.status,
      });
    }

    // ----------------------------------------------------
    // Order Finalization / Checkout
    // ----------------------------------------------------
    const checkoutMatch = path.match(/^\/api\/orders\/(\d+)\/(?:checkout|finalize)$/);
    if (checkoutMatch && method === 'POST') {
      const orderId = parseInt(checkoutMatch[1], 10);
      const order = orders.get(orderId);
      if (!order) return sendJson(404, { error: 'Order not found' });
      if (order.status !== 'RESERVED') {
        return sendJson(400, { error: `Cannot checkout order in ${order.status} state` });
      }

      const { buyer = {}, attendees: attendeeList = [], payment_method = 'OFFLINE', payment_intent_id } = body;
      if (!buyer.name || !buyer.email) {
        return sendJson(400, { error: 'Buyer name and email are required' });
      }

      order.buyer = {
        name: sanitizeString(buyer.name),
        email: buyer.email.toLowerCase().trim(),
      };
      order.payment_method = payment_method;
      order.payment_intent_id = payment_intent_id || null;

      // Assign attendees and generate barcodes
      const createdAttendees = [];
      for (const att of attendeeList) {
        const attendeeRecord = {
          id: nextAttendeeId++,
          order_id: order.id,
          event_id: order.event_id,
          name: sanitizeString(att.name || buyer.name),
          email: (att.email || buyer.email).toLowerCase().trim(),
          ticket_tier_id: att.ticket_tier_id || order.items[0].ticket_tier_id,
          barcode: `TKT-${order.id}-${nextAttendeeId}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          status: 'ACTIVE',
        };
        attendees.set(attendeeRecord.id, attendeeRecord);
        createdAttendees.push(attendeeRecord);
      }

      order.attendees = createdAttendees;
      order.status = 'COMPLETED';
      return sendJson(200, { order, attendees: createdAttendees });
    }

    // ----------------------------------------------------
    // Order Retrieval & IDOR Defense
    // ----------------------------------------------------
    const singleOrderMatch = path.match(/^\/api\/orders\/(\d+)$/);
    if (singleOrderMatch && method === 'GET') {
      const orderId = parseInt(singleOrderMatch[1], 10);
      const order = orders.get(orderId);
      if (!order) return sendJson(404, { error: 'Order not found' });

      const user = getUserFromAuthHeader(req);
      // IDOR check: If order has an owner, user must match owner or be ADMIN
      if (order.user_id) {
        if (!user || (user.id !== order.user_id && user.role !== 'ADMIN')) {
          return sendJson(403, { error: 'Forbidden: You do not own this order' });
        }
      }

      return sendJson(200, { order });
    }

    // ----------------------------------------------------
    // Order Cancellation & Inventory Release (IDOR Protected)
    // ----------------------------------------------------
    const cancelOrderMatch = path.match(/^\/api\/orders\/(\d+)\/cancel$/);
    if (cancelOrderMatch && method === 'POST') {
      const orderId = parseInt(cancelOrderMatch[1], 10);
      const order = orders.get(orderId);
      if (!order) return sendJson(404, { error: 'Order not found' });

      const user = getUserFromAuthHeader(req);
      if (order.user_id) {
        if (!user || (user.id !== order.user_id && user.role !== 'ADMIN')) {
          return sendJson(403, { error: 'Forbidden: You do not own this order' });
        }
      }

      if (order.status === 'CANCELLED') {
        return sendJson(400, { error: 'Order already cancelled' });
      }

      // Restore inventory
      for (const item of order.items) {
        const tier = ticketTiers.get(item.ticket_tier_id);
        if (tier) {
          tier.remaining_quantity += item.quantity;
        }
      }

      // Restore promo code usage if used
      if (order.promo_code) {
        for (const p of promos.values()) {
          if (p.code === order.promo_code && p.used_count > 0) {
            p.used_count -= 1;
            break;
          }
        }
      }

      order.status = 'CANCELLED';
      return sendJson(200, { message: 'Order cancelled and inventory restored', order });
    }

    // ----------------------------------------------------
    // Attendee Management CRUD Routes
    // ----------------------------------------------------
    const attendeesListMatch = path.match(/^\/api\/events\/(\d+)\/attendees$/);
    if (attendeesListMatch && method === 'GET') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      const evId = parseInt(attendeesListMatch[1], 10);
      const list = [];
      for (const a of attendees.values()) {
        if (a.event_id === evId) list.push(a);
      }
      return sendJson(200, { attendees: list });
    }

    if (attendeesListMatch && method === 'POST') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });
      const evId = parseInt(attendeesListMatch[1], 10);
      const { name, first_name, last_name, email, ticket_tier_id } = body;
      const fullName = name || `${first_name || ''} ${last_name || ''}`.trim() || 'Khách Mời';
      const att = {
        id: nextAttendeeId++,
        event_id: evId,
        name: sanitizeString(fullName),
        first_name: sanitizeString(first_name || fullName.split(' ')[0]),
        last_name: sanitizeString(last_name || ''),
        email: (email || '').toLowerCase().trim(),
        ticket_tier_id: ticket_tier_id || 1,
        barcode: `TKT-${evId}-${nextAttendeeId}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        status: 'ACTIVE',
        checked_in_at: null,
      };
      attendees.set(att.id, att);
      return sendJson(201, { attendee: att, message: 'Attendee created successfully' });
    }

    const singleAttendeeMatch = path.match(/^\/api\/events\/(\d+)\/attendees\/(\d+)$/);
    if (singleAttendeeMatch && method === 'PUT') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });
      const attId = parseInt(singleAttendeeMatch[2], 10);
      const att = attendees.get(attId);
      if (!att) return sendJson(404, { error: 'Attendee not found' });
      if (body.name) att.name = sanitizeString(body.name);
      if (body.first_name) att.first_name = sanitizeString(body.first_name);
      if (body.last_name) att.last_name = sanitizeString(body.last_name);
      if (body.email) att.email = body.email.toLowerCase().trim();
      if (body.ticket_tier_id) att.ticket_tier_id = Number(body.ticket_tier_id);
      if (body.status) att.status = body.status;
      return sendJson(200, { attendee: att, message: 'Attendee updated successfully' });
    }

    if (singleAttendeeMatch && method === 'DELETE') {
      const user = getUserFromAuthHeader(req);
      if (!user) return sendJson(401, { error: 'Unauthorized' });
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') return sendJson(403, { error: 'Forbidden' });
      const attId = parseInt(singleAttendeeMatch[2], 10);
      const att = attendees.get(attId);
      if (!att) return sendJson(404, { error: 'Attendee not found' });
      att.status = 'CANCELLED';
      return sendJson(200, { success: true, message: 'Attendee ticket cancelled successfully' });
    }

    // Default 404
    return sendJson(404, { error: `Route ${method} ${path} not found` });
  });

  return {
    server,
    listen: (port = 0) => new Promise(resolve => {
      server.listen(port, '127.0.0.1', () => {
        const addr = server.address();
        resolve({
          port: addr.port,
          url: `http://127.0.0.1:${addr.port}/api`,
          close: () => new Promise(res => server.close(res)),
        });
      });
    }),
  };
}
