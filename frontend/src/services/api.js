const API_BASE = '/api';
export { API_BASE };

class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let authToken = localStorage.getItem('token') || null;

const getVisitorId = () => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    let vid = localStorage.getItem('tf_visitor_id');
    if (!vid) {
      vid = typeof crypto !== 'undefined' && crypto.randomUUID
        ? `v_${crypto.randomUUID()}`
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('tf_visitor_id', vid);
    }
    return vid;
  } catch {
    return null;
  }
};

export const setAuthToken = (token) => {
  authToken = token;
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
};

export const getAuthToken = () => authToken;

let refreshPromise = null;

async function trySilentRefresh() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      if (data?.token) {
        setAuthToken(data.token);
        return data.token;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

const apiFetch = async (endpoint, options = {}) => {
  const {
    method = 'GET',
    body = null,
    headers = {},
    timeoutMs = 15000,
    signal = null,
    skipAuthRedirect = false,
    priority = undefined,
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) signal.addEventListener('abort', () => controller.abort());

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = { ...headers };
  if (!isFormData && !requestHeaders['Content-Type']) requestHeaders['Content-Type'] = 'application/json';
  if (authToken && !requestHeaders['Authorization']) requestHeaders['Authorization'] = `Bearer ${authToken}`;
  const visitorId = getVisitorId();
  if (visitorId && !requestHeaders['x-visitor-id']) requestHeaders['x-visitor-id'] = visitorId;

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      credentials: 'include',
      signal: controller.signal,
      ...(priority ? { priority } : {}),
      ...(body ? { body: isFormData ? body : JSON.stringify(body) } : {}),
    });

    clearTimeout(timeoutId);

    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const errorMsg = data?.message || data?.error || `Request failed with status ${response.status}`;
      const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh');

      if (response.status === 401 && !options._retriedAfterRefresh && !options.skipSilentRefresh && !isAuthEndpoint) {
        const renewedToken = await trySilentRefresh();
        if (renewedToken) {
          return apiFetch(endpoint, { ...options, _retriedAfterRefresh: true });
        }
      }

      if (response.status === 401 && !skipAuthRedirect && !isAuthEndpoint) {
        setAuthToken(null);
        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/register')
        ) {
          const currentPath = window.location.pathname + window.location.search;
          window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
        }
      }

      throw new ApiError(errorMsg, response.status, data);
    }

    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out or cancelled by user', 408);
    }
    throw err;
  }
};

const buildQuery = (params = {}, keys = Object.keys(params)) => {
  const q = new URLSearchParams();
  for (const k of keys) {
    if (params[k]) q.append(k, params[k]);
  }
  const s = q.toString();
  return s ? `?${s}` : '';
};

const orderReq = (endpoint, { method = 'GET', body, token, appendQuery = false } = {}) => {
  const q = appendQuery && token ? `?token=${encodeURIComponent(token)}` : '';
  const headers = token ? { 'x-order-token': token } : {};
  const finalBody = body !== undefined && token ? { ...body, order_token: token, session_token: token } : body;
  return apiFetch(`${endpoint}${q}`, { method, body: finalBody, headers });
};

const uploadMediaPayload = (endpoint, payload, extraKeys = []) => {
  if (typeof FormData !== 'undefined' && payload instanceof FormData) {
    return apiFetch(endpoint, { method: 'POST', body: payload });
  }
  if (payload?.file) {
    const formData = new FormData();
    formData.append('file', payload.file);
    for (const k of ['fileName', ...extraKeys]) {
      if (payload[k]) formData.append(k, payload[k]);
    }
    return apiFetch(endpoint, { method: 'POST', body: formData });
  }
  return apiFetch(endpoint, { method: 'POST', body: payload });
};

const downloadBinary = async (url, filename, errorMsg = 'Không thể tải file') => {
  const token = getAuthToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const fullUrl = url.startsWith('http') || url.startsWith('/') ? url : `${API_BASE}/${url}`;
  const res = await fetch(fullUrl, { headers });
  if (!res.ok) throw new Error(errorMsg);
  const blob = await res.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(downloadUrl);
};

export const api = {
  get: (endpoint, options) => apiFetch(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => apiFetch(endpoint, { ...options, method: 'POST', body }),

  downloadExcel: (url, filename) => downloadBinary(url, filename, 'Không thể tải file Excel'),
  downloadCsv: (url, filename) => downloadBinary(url, filename, 'Không thể tải file'),

  admin: {
    getStats: () => apiFetch('/admin/stats'),
    getUsers: () => apiFetch('/admin/users'),
    createUser: (data) => apiFetch('/admin/users', { method: 'POST', body: data }),
    toggleUserStatus: (id) => apiFetch(`/admin/users/${id}/toggle-status`, { method: 'POST' }),
    deleteUser: (id) => apiFetch(`/admin/users/${id}`, { method: 'DELETE' }),
    getEvents: () => apiFetch('/admin/events'),
    updateEventStatus: (id, status) => apiFetch(`/admin/events/${id}/status`, { method: 'PUT', body: { status } }),
    deleteEvent: (id) => apiFetch(`/admin/events/${id}`, { method: 'DELETE' }),
    getOrders: () => apiFetch('/admin/orders'),
    getAnnouncements: () => apiFetch('/admin/announcements'),
    createAnnouncement: (data) => apiFetch('/admin/announcements', { method: 'POST', body: data }),
    updateAnnouncement: (id, data) => apiFetch(`/admin/announcements/${id}`, { method: 'PUT', body: data }),
    deleteAnnouncement: (id) => apiFetch(`/admin/announcements/${id}`, { method: 'DELETE' }),
    getReports: (params) => apiFetch(`/admin/reports${buildQuery(params)}`),
    updateReport: (id, data) => apiFetch(`/admin/reports/${id}`, { method: 'PUT', body: data }),
  },

  notifications: {
    list: (options = {}) => apiFetch('/events/notifications', options),
    markRead: (id) => apiFetch(`/events/notifications/${id}/read`, { method: 'PUT' }),
    markAllRead: () => apiFetch('/events/notifications/read-all', { method: 'PUT' }),
    delete: (id) => apiFetch(`/events/notifications/${id}`, { method: 'DELETE' }),
  },

  events: {
    list: (params) => apiFetch(`/events${buildQuery(params)}`),
    getById: (id) => apiFetch(`/events/${id}`),
    getRecommendations: (params) => apiFetch(`/events/recommendations${buildQuery(params)}`),
    create: (data) => apiFetch('/events', { method: 'POST', body: data }),
    update: (id, data) => apiFetch(`/events/${id}`, { method: 'PUT', body: data }),
    delete: (id) => apiFetch(`/events/${id}`, { method: 'DELETE' }),
    uploadImage: (payload) => uploadMediaPayload('/events/upload-image', payload, ['eventId', 'mediaType']),
    deleteImage: (data) => apiFetch(data?.eventId ? `/events/${data.eventId}/images` : '/events/images', { method: 'DELETE', body: data }),
    getOrganizerDashboard: () => apiFetch('/events/organizer/dashboard'),
    exportAttendees: (id) => downloadBinary(`${API_BASE}/events/${id}/export/attendees`, `danh_sach_nguoi_tham_du_su_kien_${id}.xlsx`, 'Không thể tải file'),
    exportSales: (id) => downloadBinary(`${API_BASE}/events/${id}/export/sales`, `bao_cao_doanh_thu_su_kien_${id}.xlsx`, 'Không thể tải file'),
    getTiers: (id) => apiFetch(`/events/${id}/tiers`),
    createTier: (id, data) => apiFetch(`/events/${id}/tiers`, { method: 'POST', body: data }),
    updateTier: (id, tierId, data) => apiFetch(`/events/${id}/tiers/${tierId}`, { method: 'PUT', body: data }),
    deleteTier: (id, tierId) => apiFetch(`/events/${id}/tiers/${tierId}`, { method: 'DELETE' }),
    getPromos: (id) => apiFetch(`/events/${id}/promos`),
    createPromo: (id, data) => apiFetch(`/events/${id}/promos`, { method: 'POST', body: data }),
    updatePromo: (id, promoId, data) => apiFetch(`/events/${id}/promos/${promoId}`, { method: 'PUT', body: data }),
    deletePromo: (id, promoId) => apiFetch(`/events/${id}/promos/${promoId}`, { method: 'DELETE' }),
    validatePromo: (id, data) => apiFetch(`/events/${id}/promos/validate`, { method: 'POST', body: data }),
    getAttendees: (id) => apiFetch(`/events/${id}/attendees`),
    deleteAttendee: (id, attendeeId) => apiFetch(`/events/${id}/attendees/${attendeeId}`, { method: 'DELETE' }),
    getOrders: (id) => apiFetch(`/events/${id}/orders`),
  },

  orders: {
    getMyOrders: () => apiFetch('/orders/my'),
    getById: (id, token = null) => orderReq(`/orders/${id}`, { token, appendQuery: true }),
    reserve: (eventId, data) => apiFetch(`/public/events/${eventId}/order`, { method: 'POST', body: data }),
    checkout: (id, data, token = null) => orderReq(`/orders/${id}/checkout`, { method: 'POST', body: data, token }),
    refund: (id, data, token = null) => orderReq(`/orders/${id}/refund`, { method: 'POST', body: data, token }),
    cancel: (id, data = {}, token = null) => orderReq(`/orders/${id}/cancel`, { method: 'POST', body: data, token }),
    processPayment: (id, data, token = null) => orderReq(`/orders/${id}/payment`, { method: 'POST', body: data, token }),
    getPaymentStatus: (id, token = null) => orderReq(`/orders/${id}/payment`, { token, appendQuery: true }),
    simulatePayment: (id, token = null, data = {}) => orderReq(`/orders/${id}/simulate-payment`, { method: 'POST', body: data, token }),
    vnpayCallback: (queryString) => {
      const qs = queryString ? (queryString.startsWith('?') ? queryString : `?${queryString}`) : '';
      return apiFetch(`/orders/vnpay/callback${qs}`);
    },
  },

  reports: {
    create: (data) => apiFetch('/reports', { method: 'POST', body: data }),
  },

  news: {
    list: (params = {}) => apiFetch(`/news${buildQuery(params, ['category', 'search', 'event_id', 'author_id', 'limit', 'page'])}`),
    getMyPosts: (params = {}) => apiFetch(`/news/my${buildQuery(params, ['category', 'search', 'event_id'])}`),
    getById: (id) => apiFetch(`/news/${id}`),
    getRelated: (id, params = {}) => apiFetch(`/news/${id}/related${buildQuery(params, ['limit'])}`),
    create: (data) => apiFetch('/news', { method: 'POST', body: data }),
    update: (id, data) => apiFetch(`/news/${id}`, { method: 'PUT', body: data }),
    delete: (id) => apiFetch(`/news/${id}`, { method: 'DELETE' }),
  },

  stars: {
    list: (params = {}) => apiFetch(`/stars${buildQuery(params, ['search', 'genre', 'role', 'limit', 'page'])}`),
    getMy: () => apiFetch('/stars/my'),
    getById: (id) => apiFetch(`/stars/${id}`),
    getRelated: (id, params = {}) => apiFetch(`/stars/${id}/related${buildQuery(params, ['limit'])}`),
    update: (id, data) => apiFetch(`/stars/${id}`, { method: 'PUT', body: data }),
    toggleFollow: (id) => apiFetch(`/stars/${id}/follow`, { method: 'POST' }),
  },

  auth: {
    login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: credentials }),
    register: (payload) => apiFetch('/auth/register', { method: 'POST', body: payload }),
    refresh: () => apiFetch('/auth/refresh', { method: 'POST', body: {} }),
    heartbeat: () => apiFetch('/auth/heartbeat', { method: 'POST', body: {}, skipAuthRedirect: true }),
    logout: () => apiFetch('/auth/logout', { method: 'POST' }),
    getProfile: (options = {}) => apiFetch('/auth/me', options),
    uploadAvatar: (payload) => uploadMediaPayload('/auth/upload-avatar', payload),
    updateProfile: (data) => apiFetch('/auth/profile', { method: 'PUT', body: data }),
    changePassword: (data) => apiFetch('/auth/password', { method: 'PUT', body: data }),
  },

  // AI Event Concierge APIs
  ai: {
    status: () => apiFetch('/ai/status', { skipAuthRedirect: true }),
    chat: (payload) => apiFetch('/ai/chat', { method: 'POST', body: payload, skipAuthRedirect: true, timeoutMs: 45000 }),
  },
};
