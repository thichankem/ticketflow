import React, { createContext, useContext, useEffect } from 'react';

const DICTIONARY = {
  'nav.explore': 'Khám phá',
  'nav.stars': 'Stars',
  'nav.my_tickets': 'Vé của tôi',
  'nav.news': 'Tin tức',
  'nav.login': 'Đăng nhập',
  'nav.register': 'Đăng ký',
  'nav.logout': 'Đăng xuất',
  'nav.profile': 'Hồ sơ',
  'nav.organizer_studio': 'Quản lý sự kiện',
  'nav.organizer_news': 'Quản lý tin tức',
  'nav.create_event': 'Tạo sự kiện',
  'nav.admin_console': 'Quản trị sàn',
  'nav.report_issue': 'Báo cáo',
  'nav.notifications': 'Thông báo hộp thư',
  'nav.no_notifications': 'Chưa có thông báo mới nào',
  'role.attendee': 'Khách mua vé',
  'action.apply': 'Áp dụng',
  'home.search_placeholder': 'Tìm kiếm sự kiện theo tên, nghệ sĩ, địa điểm...',
  'home.view_all': 'Xem tất cả',
  'stars.page_title': 'Khám Phá Stars & Nghệ Sĩ',
  'stars.search_placeholder': 'Tìm kiếm nghệ sĩ, ban nhạc, ca sĩ hoặc thể loại...',
  'stars.activity_schedule': 'Lịch hoạt động',
  'stars.empty_search': 'Không tìm thấy nghệ sĩ nào khớp với từ khóa tìm kiếm.',
  'event.about_title': 'Giới thiệu sự kiện',
  'event.agenda_title': 'Lịch trình sự kiện',
  'event.seatmap_title': 'Sơ đồ chỗ ngồi',
  'event.sidebar_title': 'Chọn hạng vé',
  'event.no_tiers': 'Hiện chưa có hạng vé nào được mở bán.',
  'event.sold_out': 'Đã hết vé',
  'event.free_ticket': 'Miễn phí',
  'event.promo_label': 'Mã giảm giá:',
  'event.promo_placeholder': 'Nhập mã giảm giá',
  'event.summary_discount': 'Mã giảm giá',
  'event.reserve_btn_empty': 'Vui lòng chọn vé',
  'event.reserve_btn_submitting': 'Đang xử lý đặt vé...',
  'event.recommended_title': 'Có thể bạn sẽ thích',
  'checkout.buyer_name': 'Họ và tên *',
  'checkout.buyer_email': 'Email nhận vé *',
  'checkout.buyer_phone': 'Số điện thoại *',
  'checkout.free_alert': 'Đơn hàng miễn phí (0 đ).',
  'checkout.submit_free': 'Xác nhận đăng ký vé miễn phí',
  'checkout.submit_pay': 'Thanh toán',
  'checkout.submit_processing': 'Đang xử lý thanh toán...',
  'checkout.summary_title': 'Tóm tắt đơn hàng',
  'checkout.subtotal': 'Tạm tính:',
  'checkout.total_due': 'Tổng thanh toán:',
  'checkout.cancel_hold': 'Hủy giữ chỗ',
  'checkout.cancel_modal_msg': 'Xác nhận hủy phiên giữ chỗ?',
  'checkout.empty_title': 'Chưa chọn vé thanh toán',
  'checkout.empty_desc': 'Chưa chọn vé hoặc phiên đặt vé đã hết hạn.',
  'checkout.empty_btn': 'Khám phá sự kiện',
  'news.search_placeholder': 'Tìm kiếm bài viết theo tiêu đề, ban tổ chức, sự kiện...',
  'mytickets.tab_history': 'Lịch Sử Mua Hàng',
  'auth.login_title': 'Đăng Nhập',
  'auth.register_title': 'Đăng Ký Tài Khoản',
  'profile.personal_info': 'Thông tin cá nhân',
  'profile.security_info': 'Đổi mật khẩu',
  'profile.name': 'Họ và tên *',
  'profile.email': 'Địa chỉ email *',
  'profile.phone': 'Số điện thoại',
  'profile.role': 'Vai trò tài khoản',
  'profile.save_btn': 'Lưu thay đổi',
  'profile.saving_btn': 'Đang lưu...',
  'profile.current_password': 'Mật khẩu hiện tại *',
  'profile.new_password': 'Mật khẩu mới *',
  'profile.confirm_password': 'Xác nhận mật khẩu mới *',
  'profile.change_password_btn': 'Cập nhật mật khẩu',
  'profile.changing_password_btn': 'Đang cập nhật...',
  'profile.update_success': 'Cập nhật thông tin hồ sơ thành công!',
  'profile.password_success': 'Đổi mật khẩu thành công!',
  'organizer.title': 'Studio Ban Tổ Chức',
  'organizer.tab_tiers': 'Hạng Vé',
  'organizer.tab_promos': 'Mã Giảm Giá',
  'organizer.no_tiers': 'Chưa có hạng vé nào.',
  'organizer.no_promos': 'Chưa có mã giảm giá nào.',
  'admin.tab_overview': 'Tổng quan',
  'admin.tab_orders': 'Lịch sử',
  'admin.tab_reports': 'Báo cáo vi phạm',
};

const t = (key, fallback = '') => DICTIONARY[key] ?? (fallback || key);
const LanguageContext = createContext({ t });

export const LanguageProvider = ({ children }) => {
  useEffect(() => {
    try {
      localStorage.removeItem('tf_lang');
      document.documentElement.lang = 'vi';
    } catch {}
  }, []);

  return <LanguageContext.Provider value={{ t }}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
