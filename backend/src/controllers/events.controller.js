import eventsService from '../services/events.service.js';
import recommendationService from '../services/recommendation.service.js';
import storageService from '../services/storage.service.js';
import ordersService from '../services/orders.service.js';
import notificationsService from '../services/notifications.service.js';
import announcementsService from '../services/announcements.service.js';
import { asyncHandler, extractUploadPayload, sendXlsx } from '../utils/http.js';

function extractVisitorKey(req) {
  const raw = req.headers['x-visitor-id'] || req.headers['x-session-id'] || req.query?.visitor_id || req.ip || null;
  return raw ? String(raw).trim() : null;
}

export default {
  list: asyncHandler(async (_req, res) => res.status(200).json({ events: await eventsService.listEvents() })),

  getById: asyncHandler(async (req, res) => {
    const event = await eventsService.getEventById(req.params.id, req.user);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    await recommendationService
      .trackView({ userId: req.user?.id || null, visitorKey: extractVisitorKey(req), eventId: req.params.id })
      .catch(() => {});
    return res.status(200).json({ event });
  }),

  create: asyncHandler(async (req, res) => res.status(201).json({ event: await eventsService.createEvent(req.user, req.body) })),

  update: asyncHandler(async (req, res) => res.status(200).json({ event: await eventsService.updateEvent(req.user, req.params.id, req.body) })),

  delete: asyncHandler(async (req, res) => {
    const result = await eventsService.deleteEvent(req.user, req.params.id);
    if (result?.status === 'PARTIALLY_REFUNDED' || result?.success === false) {
      return res.status(409).json({
        message: result?.message || 'Event could not be completely deleted due to partial refund failures',
        ...result,
      });
    }
    return res.status(200).json({ message: result?.message || 'Event deleted', ...result });
  }),

  organizerDashboard: asyncHandler(async (req, res) => res.status(200).json({ events: await eventsService.getOrganizerDashboard(req.user) })),

  recommendations: asyncHandler(async (req, res) => {
    const { current_id, category, tags, province, limit, mode, user_id, visitor_id } = req.query;
    const parsedTags = typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : (Array.isArray(tags) ? tags : []);
    const { recommendations, meta } = await recommendationService.recommendWithMeta({
      userId: req.user ? req.user.id : (user_id || null),
      visitorKey: visitor_id || extractVisitorKey(req),
      mode,
      currentEventId: current_id,
      category,
      tags: parsedTags,
      userProvince: province,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
    return res.status(200).json({ recommendations, algorithm: meta.algorithm, meta });
  }),

  uploadImage: asyncHandler(async (req, res) => {
    const { fileData, fileName, mimeType } = extractUploadPayload(req, 'image.webp');
    const result = await storageService.uploadEventImage({
      fileData,
      fileName,
      mimeType,
      eventId: req.params?.id || req.body?.eventId,
      mediaType: req.body?.mediaType || req.params?.type || 'cover',
      user: req.user,
    });

    return res.status(200).json({
      success: true,
      message: 'Image uploaded and automatically optimized successfully',
      url: result.url,
      path: result.path,
      key: result.key,
      size: result.metadata.size,
      mimeType: result.metadata.mimeType,
      metadata: result.metadata,
    });
  }),

  deleteImage: asyncHandler(async (req, res) => {
    const result = await storageService.deleteEventImage({
      eventId: req.params?.id || req.body?.eventId,
      mediaType: req.params?.type || req.body?.mediaType || 'cover',
      storagePath: req.body?.storagePath || req.body?.path || req.query?.path,
      user: req.user,
    });
    return res.status(200).json({ success: true, message: 'Image deleted successfully', ...result });
  }),

  getNotifications: asyncHandler(async (req, res) => res.status(200).json({ notifications: await notificationsService.getUserNotifications(req.user.id) })),

  markNotificationRead: asyncHandler(async (req, res) => {
    await notificationsService.markAsRead(req.params.id, req.user.id);
    return res.status(200).json({ success: true });
  }),

  markAllNotificationsRead: asyncHandler(async (req, res) => {
    await notificationsService.markAllAsRead(req.user.id);
    return res.status(200).json({ success: true });
  }),

  deleteNotification: asyncHandler(async (req, res) => {
    await notificationsService.deleteNotification(req.params.id, req.user.id);
    return res.status(200).json({ success: true, message: 'Notification deleted successfully' });
  }),

  clearNotifications: asyncHandler(async (req, res) => {
    await notificationsService.clearAllNotifications(req.user.id);
    return res.status(200).json({ success: true, message: 'All notifications cleared' });
  }),

  getAnnouncements: asyncHandler(async (_req, res) => res.status(200).json({ announcements: await announcementsService.getAnnouncements() })),

  exportAttendees: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const attendees = await ordersService.getAttendeesByEvent(id, req.user);
    const rows = [
      ['STT', 'Mã Vé', 'Họ Và Tên', 'Email', 'Số Điện Thoại', 'Hạng Vé', 'Loại Khách', 'Trạng Thái'],
      ...(attendees || []).map((att, idx) => [
        idx + 1,
        att.ticket_code || att.barcode || att.short_id || String(att.id || ''),
        att.name || `${att.first_name || ''} ${att.last_name || ''}`.trim() || '—',
        att.email || '—',
        att.phone || '—',
        att.tier_name || att.ticket_tier_name || att.ticket_tier_id || 'Tiêu chuẩn',
        att.is_guest ? 'Khách mời VIP' : 'Khách mua vé',
        att.status === 'ACTIVE' ? 'Hợp lệ' : (att.status === 'CANCELLED' ? 'Đã hủy' : (att.status || 'Hợp lệ')),
      ]),
    ];
    return sendXlsx(res, `danh_sach_nguoi_tham_du_su_kien_${id}.xlsx`, 'Danh Sách Người Tham Dự', rows, [6, 20, 25, 28, 15, 20, 16, 14]);
  }),

  exportSales: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const orders = await ordersService.getOrdersByEvent(id, req.user);
    const rows = [
      ['STT', 'Mã Đơn', 'Mã Rút Gọn', 'Tên Khách Hàng', 'Email', 'Tạm Tính (VNĐ)', 'Giảm Giá (VNĐ)', 'Tổng Tiền (VNĐ)', 'Mã Giảm Giá', 'Cổng Thanh Toán', 'Trạng Thái', 'Ngày Tạo'],
      ...(orders || []).map((ord, idx) => [
        idx + 1,
        String(ord.id || ''),
        ord.short_id || '',
        ord.customer_name || ord.first_name || '—',
        ord.customer_email || ord.email || '—',
        Number(ord.subtotal || ord.total_before_additions || 0),
        Number(ord.discount_amount || ord.discount || 0),
        Number(ord.total_gross || ord.total || 0),
        ord.promo_code || '—',
        ord.payment_gateway || ord.payment_method || 'VNPAY',
        ord.status === 'COMPLETED' ? 'Thành công' : (ord.status === 'CANCELLED' ? 'Đã hủy' : (ord.status || 'Thành công')),
        ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : '—',
      ]),
    ];
    return sendXlsx(res, `bao_cao_doanh_thu_su_kien_${id}.xlsx`, 'Báo Cáo Doanh Thu', rows, [6, 12, 14, 25, 28, 15, 15, 15, 14, 16, 14, 20]);
  }),
};
