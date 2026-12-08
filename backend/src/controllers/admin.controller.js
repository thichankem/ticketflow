import adminService from '../services/admin.service.js';
import eventsService from '../services/events.service.js';
import ordersService from '../services/orders.service.js';
import announcementsService from '../services/announcements.service.js';
import auditService from '../services/audit.service.js';
import { asyncHandler, sendXlsx } from '../utils/http.js';

const ORDER_STATUS_VI = {
  COMPLETED: 'Hoàn tất',
  PAID: 'Hoàn tất',
  PENDING_PAYMENT: 'Chờ thanh toán',
  RESERVED: 'Đang giữ chỗ',
  CANCELLED: 'Đã hủy',
  REFUNDED: 'Đã hoàn tiền',
  EXPIRED: 'Hết hạn',
};

export default {
  getStats: asyncHandler(async (_req, res) => res.status(200).json(await adminService.getStats())),

  suspendUser: asyncHandler(async (req, res) => {
    const user = await adminService.suspendUser(req.params.id);
    return res.status(200).json({ message: 'User suspended successfully', user });
  }),

  getUsers: asyncHandler(async (_req, res) => res.status(200).json({ users: await adminService.getAllUsers() })),

  updateUserRole: asyncHandler(async (req, res) => {
    const user = await adminService.updateUserRole(req.params.id, req.body.role);
    return res.status(200).json({ message: 'User role updated successfully', user });
  }),

  toggleUserStatus: asyncHandler(async (req, res) => {
    const user = await adminService.toggleUserStatus(req.params.id);
    return res.status(200).json({ message: 'User status toggled successfully', user });
  }),

  deleteUser: asyncHandler(async (req, res) => {
    await adminService.deleteUser(req.params.id);
    return res.status(200).json({ message: 'User deleted successfully' });
  }),

  createUser: asyncHandler(async (req, res) => {
    const user = await adminService.adminCreateUser(req.body);
    return res.status(201).json({ message: 'User created successfully', user });
  }),

  updateUser: asyncHandler(async (req, res) => {
    const user = await adminService.adminUpdateUser(req.params.id, req.body);
    return res.status(200).json({ message: 'User updated successfully', user });
  }),

  getEvents: asyncHandler(async (_req, res) => {
    const events = await eventsService.getAllEventsWithMetrics();
    return res.status(200).json({ events });
  }),

  updateEventStatus: asyncHandler(async (req, res) => {
    const event = await eventsService.updateEventStatus(req.params.id, req.body.status);
    return res.status(200).json({ message: 'Event status updated successfully', event });
  }),

  deleteEvent: asyncHandler(async (req, res) => {
    const result = await eventsService.adminDeleteEvent(req.params.id);
    return res.status(200).json({ message: result?.message || 'Event deleted successfully', ...result });
  }),

  getOrders: asyncHandler(async (_req, res) => res.status(200).json({ orders: await ordersService.getAllOrders() })),

  massRefund: asyncHandler(async (req, res) => res.status(200).json(await ordersService.massRefundEvent(req.params.id, req.user))),

  exportAuditReport: asyncHandler(async (_req, res) => {
    const orders = await ordersService.getAllOrders();
    const rows = [
      ['STT', 'Mã Đơn', 'Mã Rút Gọn', 'Mã Sự Kiện', 'Tên Khách Hàng', 'Email', 'Tạm Tính (VNĐ)', 'Tổng Tiền (VNĐ)', 'Mã Giảm Giá', 'Cổng Thanh Toán', 'Trạng Thái', 'Thời Gian Tạo'],
      ...(orders || []).map((ord, idx) => [
        idx + 1,
        String(ord.id || ''),
        ord.short_id || ord.orderShortId || `ORD-${ord.id}`,
        ord.event_id ? `#${ord.event_id}` : '—',
        ord.customer_name || ord.buyer_name || ord.first_name || 'Khách vãng lai',
        ord.customer_email || ord.buyer_email || ord.email || '—',
        Number(ord.subtotal || ord.total_before_additions || 0),
        Number(ord.total_gross || ord.total || 0),
        ord.promo_code || '—',
        ord.payment_gateway || ord.payment_method || 'VNPAY',
        ORDER_STATUS_VI[ord.status] || ord.status || 'Hoàn tất',
        ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : '—',
      ]),
    ];
    return sendXlsx(res, 'bao_cao_kiem_toan_don_hang.xlsx', 'Kiểm Toán Đơn Hàng', rows, [6, 12, 14, 12, 25, 28, 16, 16, 14, 18, 16, 22]);
  }),

  getAnnouncements: asyncHandler(async (_req, res) => {
    return res.status(200).json({ announcements: await announcementsService.getAnnouncements() });
  }),

  createAnnouncement: asyncHandler(async (req, res) => {
    const { title, message, type, target_role } = req.body;
    const result = await announcementsService.createAnnouncement({
      title, message, type, targetRole: target_role, createdBy: req.user?.id,
    });
    return res.status(201).json(result);
  }),

  updateAnnouncement: asyncHandler(async (req, res) => {
    const { title, message, type, target_role } = req.body;
    return res.status(200).json(await announcementsService.updateAnnouncement(req.params.id, { title, message, type, target_role }));
  }),

  deleteAnnouncement: asyncHandler(async (req, res) => {
    return res.status(200).json(await announcementsService.deleteAnnouncement(req.params.id));
  }),

  getAuditLogs: asyncHandler(async (req, res) => {
    const { limit, offset, action, target_type } = req.query;
    const logs = await auditService.getLogs({
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
      action,
      targetType: target_type,
    });
    return res.status(200).json({ logs });
  }),
};
