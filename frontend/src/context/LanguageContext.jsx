import React, { createContext, useContext, useEffect } from 'react';

export const DICTIONARY = {
  // Navigation & Common Layouts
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

  // Common Actions
  'action.apply': 'Áp dụng',
  'action.print': 'In biên lai / Lưu PDF',

  // Home Page
  'home.search_placeholder': 'Tìm kiếm sự kiện theo tên, nghệ sĩ, địa điểm...',
  'home.featured_heading': 'Sự Kiện Nổi Bật',
  'home.upcoming_heading': 'Sự Kiện Sắp Diễn Ra',
  'home.view_all': 'Xem tất cả',

  // Stars & Artists Discovery
  'stars.page_title': 'Khám Phá Stars & Nghệ Sĩ',
  'stars.search_placeholder': 'Tìm kiếm nghệ sĩ, ban nhạc, ca sĩ hoặc thể loại...',
  'stars.activity_schedule': 'Lịch hoạt động',
  'stars.empty_search': 'Không tìm thấy nghệ sĩ nào khớp với từ khóa tìm kiếm.',

  // Event Details
  'event.about_title': 'Giới thiệu sự kiện',
  'event.agenda_title': 'Lịch trình sự kiện',
  'event.seatmap_title': 'Sơ đồ chỗ ngồi',
  'event.seatmap_stage': 'SÂN KHẤU CHÍNH',
  'event.policy_title': 'Chính sách hoàn hủy vé',
  'event.policy_self_service': 'Bạn có thể gửi yêu cầu hủy vé tại trang Vé của tôi nếu đáp ứng điều kiện hoàn vé của sự kiện.',
  'event.policy_refund': 'Hoàn tiền 100% nếu sự kiện bị hoãn hoặc hủy bỏ.',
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

  // Checkout Page
  'checkout.buyer_name': 'Họ và tên *',
  'checkout.buyer_email': 'Email nhận vé *',
  'checkout.buyer_phone': 'Số điện thoại *',
  'checkout.free_alert': 'Đơn hàng miễn phí (0 đ). Bạn có thể hoàn tất nhận vé ngay.',
  'checkout.submit_free': 'Xác nhận đăng ký vé miễn phí',
  'checkout.submit_pay': 'Thanh toán',
  'checkout.submit_processing': 'Đang xử lý thanh toán...',
  'checkout.summary_title': 'Tóm tắt đơn hàng',
  'checkout.subtotal': 'Tạm tính:',
  'checkout.total_due': 'Tổng thanh toán:',
  'checkout.cancel_hold': 'Hủy giữ chỗ',
  'checkout.cancel_modal_msg': 'Bạn có chắc chắn muốn hủy phiên giữ chỗ và nhả lại vé cho khách khác? Toàn bộ số vé đang giữ sẽ được hoàn trả lại hệ thống.',
  'checkout.empty_title': 'Chưa chọn vé thanh toán',
  'checkout.empty_desc': 'Bạn chưa chọn vé hoặc phiên đặt vé đã hết hạn.',
  'checkout.empty_btn': 'Khám phá sự kiện',

  // News
  'news.search_placeholder': 'Tìm kiếm bài viết theo tiêu đề, ban tổ chức, sự kiện...',

  // Receipt Page
  'receipt.header_badge': 'Biên lai thanh toán',
  'receipt.headline': 'Biên lai thanh toán',
  'receipt.code_label': 'Mã biên lai:',
  'receipt.order_label': 'Mã đơn:',
  'receipt.meta_event': 'SỰ KIỆN',
  'receipt.meta_buyer': 'NGƯỜI MUA VÉ',
  'receipt.meta_payment': 'THANH TOÁN',

  // My Tickets Page
  'tickets.tab_active': 'Vé Sắp Diễn Ra',
  'tickets.tab_history': 'Lịch Sử Mua Hàng',
  'mytickets.tab_history': 'Lịch Sử Mua Hàng',
  'tickets.search_placeholder': 'Tìm theo mã đơn, sự kiện, người tham dự...',

  // Auth Pages
  'auth.login_title': 'Đăng Nhập',
  'auth.register_title': 'Đăng Ký Tài Khoản',
  'auth.register_sub': '',
  'auth.email': 'Địa Chỉ Email',
  'auth.password': 'Mật Khẩu',

  // Profile Page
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

  // Organizer & Admin
  'organizer.title': 'Studio Ban Tổ Chức',
  'organizer.tab_tiers': 'Hạng Vé',
  'organizer.tab_promos': 'Mã Giảm Giá',
  'organizer.no_tiers': 'Chưa có hạng vé nào. Hãy thêm hạng vé đầu tiên bằng biểu mẫu bên cạnh.',
  'organizer.no_promos': 'Chưa có mã giảm giá nào. Hãy tạo mã khuyến mãi để chạy chiến dịch giảm giá.',
  'admin.tab_overview': 'Tổng quan',
  'admin.tab_orders': 'Lịch sử',
  'admin.tab_reports': 'Báo cáo vi phạm',
};

const LanguageContext = createContext({
  lang: 'vi',
  isVi: true,
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (key, fallback = '') => DICTIONARY[key] || fallback || key,
});

export const LanguageProvider = ({ children }) => {
  useEffect(() => {
    try {
      localStorage.removeItem('tf_lang');
      document.documentElement.lang = 'vi';
    } catch {}
  }, []);

  const t = (key, fallback = '') => {
    if (DICTIONARY[key] !== undefined) {
      return DICTIONARY[key];
    }
    return fallback || key;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang: 'vi',
        isVi: true,
        isEn: false,
        setLang: () => {},
        toggleLang: () => {},
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;
