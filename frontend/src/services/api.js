/**
 * Native Fetch HTTP Client Wrapper
 * Implements explicit status checks, AbortController timeout, Bearer header, and credentials: 'include'.
 */

const API_BASE = '/api';
const API_BASE_URL = API_BASE;
export { API_BASE, API_BASE_URL };

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let authToken = localStorage.getItem('token') || null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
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

export const apiFetch = async (endpoint, options = {}) => {
  const {
    method = 'GET',
    body = null,
    headers = {},
    timeoutMs = 15000,
    signal = null,
    skipAuthRedirect = false,
  } = options;

  // AbortController for timeout & cancellation
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // If external signal provided, forward it
  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = {
    ...headers,
  };
  if (!isFormData && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (authToken && !requestHeaders['Authorization']) {
    requestHeaders['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      credentials: 'include', // Include HttpOnly cookies
      signal: controller.signal,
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

    // Explicit HTTP status validation
    if (!response.ok) {
      const errorMsg = data?.message || data?.error || `Request failed with status ${response.status}`;

      // Silently attempt refresh before treating 401 as expired session
      if (
        response.status === 401 &&
        !options._retriedAfterRefresh &&
        !url.includes('/auth/login') &&
        !url.includes('/auth/register') &&
        !url.includes('/auth/refresh')
      ) {
        const renewedToken = await trySilentRefresh();
        if (renewedToken) {
          return apiFetch(endpoint, { ...options, _retriedAfterRefresh: true });
        }
      }

      // Redirect to login only when session truly cannot be refreshed
      if (
        response.status === 401 &&
        !skipAuthRedirect &&
        !url.includes('/auth/login') &&
        !url.includes('/auth/register') &&
        !url.includes('/auth/refresh')
      ) {
        setAuthToken(null);
        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/register')
        ) {
          const currentPath = window.location.pathname + window.location.search;
          const redirectParam = encodeURIComponent(currentPath);
          window.location.href = `/login?redirect=${redirectParam}`;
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

const downloadBinary = async (url, filename, errorMsg = 'Không thể tải file') => {
  const token = getAuthToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const fullUrl = (url.startsWith('http') || url.startsWith('/')) ? url : `${API_BASE}/${url}`;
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
  put: (endpoint, body, options) => apiFetch(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options) => apiFetch(endpoint, { ...options, method: 'DELETE' }),

  downloadExcel: (url, filename) => downloadBinary(url, filename, 'Không thể tải file Excel'),
  downloadCsv: (url, filename) => downloadBinary(url, filename, 'Không thể tải file'),

  // Admin APIs
  admin: {
    getStats: () => apiFetch('/admin/stats'),
    getUsers: () => apiFetch('/admin/users'),
    createUser: (data) => apiFetch('/admin/users', { method: 'POST', body: data }),
    updateUser: (id, data) => apiFetch(`/admin/users/${id}`, { method: 'PUT', body: data }),
    updateUserRole: (id, role) => apiFetch(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
    toggleUserStatus: (id) => apiFetch(`/admin/users/${id}/toggle-status`, { method: 'POST' }),
    suspendUser: (id) => apiFetch(`/admin/users/${id}/suspend`, { method: 'POST' }),
    deleteUser: (id) => apiFetch(`/admin/users/${id}`, { method: 'DELETE' }),
    getEvents: () => apiFetch('/admin/events'),
    updateEventStatus: (id, status) => apiFetch(`/admin/events/${id}/status`, { method: 'PUT', body: { status } }),
    deleteEvent: (id) => apiFetch(`/admin/events/${id}`, { method: 'DELETE' }),
    getOrders: () => apiFetch('/admin/orders'),
    exportAuditReport: () => api.downloadExcel(`${API_BASE_URL}/admin/export/audit`, 'bao_cao_kiem_toan_don_hang.xlsx'),
    getAnnouncements: () => apiFetch('/admin/announcements'),
    createAnnouncement: (data) => apiFetch('/admin/announcements', { method: 'POST', body: data }),
    updateAnnouncement: (id, data) => apiFetch(`/admin/announcements/${id}`, { method: 'PUT', body: data }),
    deleteAnnouncement: (id) => apiFetch(`/admin/announcements/${id}`, { method: 'DELETE' }),
    getReports: (params) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return apiFetch(`/admin/reports${q}`);
    },
    getReportStats: () => apiFetch('/admin/reports/stats'),
    getReportById: (id) => apiFetch(`/admin/reports/${id}`),
    updateReport: (id, data) => apiFetch(`/admin/reports/${id}`, { method: 'PUT', body: data }),
  },

  // Broadcast Announcements (Public / In-App)
  announcements: {
    list: () => apiFetch('/events/announcements'),
  },

  // In-App Notifications APIs
  notifications: {
    list: () => apiFetch('/events/notifications'),
    markRead: (id) => apiFetch(`/events/notifications/${id}/read`, { method: 'PUT' }),
    markAllRead: () => apiFetch('/events/notifications/read-all', { method: 'PUT' }),
    delete: (id) => apiFetch(`/events/notifications/${id}`, { method: 'DELETE' }),
    clearAll: () => apiFetch('/events/notifications', { method: 'DELETE' }),
  },

  // Events & Organizer APIs
  events: {
    list: (params) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return apiFetch(`/events${q}`);
    },
    getById: (id) => apiFetch(`/events/${id}`),
    getRecommendations: (params) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : '';
      return apiFetch(`/events/recommendations${q}`);
    },
    create: (data) => apiFetch('/events', { method: 'POST', body: data }),
    update: (id, data) => apiFetch(`/events/${id}`, { method: 'PUT', body: data }),
    delete: (id) => apiFetch(`/events/${id}`, { method: 'DELETE' }),
    uploadImage: (payload) => {
      if (typeof FormData !== 'undefined' && payload instanceof FormData) {
        return apiFetch('/events/upload-image', { method: 'POST', body: payload });
      }
      if (payload?.file) {
        const formData = new FormData();
        formData.append('file', payload.file);
        if (payload.eventId) formData.append('eventId', payload.eventId);
        if (payload.mediaType) formData.append('mediaType', payload.mediaType);
        if (payload.fileName) formData.append('fileName', payload.fileName);
        return apiFetch('/events/upload-image', { method: 'POST', body: formData });
      }
      return apiFetch('/events/upload-image', { method: 'POST', body: payload });
    },
    deleteImage: (data) => {
      const endpoint = data?.eventId ? `/events/${data.eventId}/images` : '/events/images';
      return apiFetch(endpoint, { method: 'DELETE', body: data });
    },

    // Organizer Dashboard & Finance
    getOrganizerDashboard: () => apiFetch('/events/organizer/dashboard'),
    getOrganizerFinance: (params = {}) => {
      const q = buildQuery(params, ['event_id', 'provider']);
      return apiFetch(`/events/organizer/finance${q}`);
    },
    updateOrganizerPayoutSettings: (data) =>
      apiFetch('/events/organizer/payout-settings', { method: 'PUT', body: data }),

    // Excel Exports (Phân hệ 2.14)
    exportAttendees: (id) => api.downloadCsv(`${API_BASE_URL}/events/${id}/export/attendees`, `danh_sach_nguoi_tham_du_su_kien_${id}.xlsx`),
    exportSales: (id) => api.downloadCsv(`${API_BASE_URL}/events/${id}/export/sales`, `bao_cao_doanh_thu_su_kien_${id}.xlsx`),

    // Tiers
    getTiers: (id) => apiFetch(`/events/${id}/tiers`),
    createTier: (id, data) => apiFetch(`/events/${id}/tiers`, { method: 'POST', body: data }),
    updateTier: (id, tierId, data) => apiFetch(`/events/${id}/tiers/${tierId}`, { method: 'PUT', body: data }),
    deleteTier: (id, tierId) => apiFetch(`/events/${id}/tiers/${tierId}`, { method: 'DELETE' }),

    // Promos
    getPromos: (id) => apiFetch(`/events/${id}/promos`),
    createPromo: (id, data) => apiFetch(`/events/${id}/promos`, { method: 'POST', body: data }),
    updatePromo: (id, promoId, data) => apiFetch(`/events/${id}/promos/${promoId}`, { method: 'PUT', body: data }),
    deletePromo: (id, promoId) => apiFetch(`/events/${id}/promos/${promoId}`, { method: 'DELETE' }),

    // PDF Attachments (Full CRUD)
    getAttachments: (id) => apiFetch(`/events/${id}/attachments`),
    uploadAttachment: (id, payload) => apiFetch(`/events/${id}/attachments`, { method: 'POST', body: payload }),
    updateAttachment: (id, attachmentId, data) => apiFetch(`/events/${id}/attachments/${attachmentId}`, { method: 'PUT', body: data }),
    deleteAttachment: (id, attachmentId) => apiFetch(`/events/${id}/attachments/${attachmentId}`, { method: 'DELETE' }),

    // Attendees & Orders
    getAttendees: (id) => apiFetch(`/events/${id}/attendees`),
    createAttendee: (id, data) => apiFetch(`/events/${id}/attendees`, { method: 'POST', body: data }),
    updateAttendee: (id, attendeeId, data) => apiFetch(`/events/${id}/attendees/${attendeeId}`, { method: 'PUT', body: data }),
    deleteAttendee: (id, attendeeId) => apiFetch(`/events/${id}/attendees/${attendeeId}`, { method: 'DELETE' }),
    getOrders: (id) => apiFetch(`/events/${id}/orders`),
  },

  // Location APIs
  location: {
    getProvinces: () => apiFetch('/location/provinces'),
    getDistance: (from, to) => apiFetch(`/location/distance?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
  },

  // Orders & Refunds APIs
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
    getReceipt: (id, token = null) => orderReq(`/orders/${id}/receipt`, { token, appendQuery: true }),
  },

  // Reports APIs
  reports: {
    create: (data) => apiFetch('/reports', { method: 'POST', body: data }),
    getMyReports: () => apiFetch('/reports/my'),
    reportEvent: (eventId, data) => apiFetch(`/events/${eventId}/report`, { method: 'POST', body: data }),
  },

  // News & Organizer Posts APIs
  news: {
    list: (params = {}) => apiFetch(`/news${buildQuery(params, ['category', 'search', 'event_id', 'author_id', 'limit', 'page'])}`),
    getMyPosts: (params = {}) => apiFetch(`/news/my${buildQuery(params, ['category', 'search', 'event_id'])}`),
    getById: (id) => apiFetch(`/news/${id}`),
    create: (data) => apiFetch('/news', { method: 'POST', body: data }),
    update: (id, data) => apiFetch(`/news/${id}`, { method: 'PUT', body: data }),
    delete: (id) => apiFetch(`/news/${id}`, { method: 'DELETE' }),
  },

  // Stars & Artists APIs
  stars: {
    list: (params = {}) => apiFetch(`/stars${buildQuery(params, ['search', 'genre', 'role', 'limit', 'page'])}`),
    getMy: () => apiFetch('/stars/my'),
    getById: (id) => apiFetch(`/stars/${id}`),
    update: (id, data) => apiFetch(`/stars/${id}`, { method: 'PUT', body: data }),
    toggleFollow: (id) => apiFetch(`/stars/${id}/follow`, { method: 'POST' }),
  },

  // Auth & Profile APIs
  auth: {
    login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: credentials }),
    logout: () => apiFetch('/auth/logout', { method: 'POST' }),
    getProfile: (options = {}) => apiFetch('/auth/me', options),
    uploadAvatar: (payload) => {
      if (typeof FormData !== 'undefined' && payload instanceof FormData) {
        return apiFetch('/auth/upload-avatar', { method: 'POST', body: payload });
      }
      if (payload?.file) {
        const formData = new FormData();
        formData.append('file', payload.file);
        if (payload.fileName) formData.append('fileName', payload.fileName);
        return apiFetch('/auth/upload-avatar', { method: 'POST', body: formData });
      }
      return apiFetch('/auth/upload-avatar', { method: 'POST', body: payload });
    },
    updateProfile: (data) => apiFetch('/auth/profile', { method: 'PUT', body: data }),
    changePassword: (data) => apiFetch('/auth/password', { method: 'PUT', body: data }),
  },

  // AI Event Concierge APIs
  ai: {
    status: () => apiFetch('/ai/status', { skipAuthRedirect: true }),
    chat: (payload) => apiFetch('/ai/chat', { method: 'POST', body: payload, skipAuthRedirect: true, timeoutMs: 45000 }),
  },
};

export default api;
