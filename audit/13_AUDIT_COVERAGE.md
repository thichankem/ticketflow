# BÁO CÁO ĐỘ BAO PHỦ KIỂM TOÁN HỆ THỐNG (AUDIT COVERAGE MATRIX)
## TICKETFLOW CODEBASE AUDIT (100% CODEBASE COVERAGE)

---

## 1. PHƯƠNG PHÁP & CÔNG CỤ THỰC HIỆN KIỂM TOÁN

Cuộc kiểm toán này được tiến hành bằng cách phối hợp đa phương pháp:
1. **Phân tích tĩnh (Static Code Analysis):** Quét 100% tệp mã nguồn trong dự án (Frontend JSX/CSS, Backend JS/SQL), đối chiếu trực tiếp với tài liệu đặc tả chuẩn `SPEC.md` v3.3.0.
2. **Kiểm thử động (Dynamic Test Execution):** Thực thi trực tiếp toàn bộ 4 bộ test tự động của dự án (`npm run build`, `npm --prefix backend test`, `npm test`, `npm run test:uiux`, `python tests/e2e/assets/verify_all.py`).
3. **Thẩm định cơ sở dữ liệu (Database Schema Inspection):** Truy vấn bảng danh mục hệ thống `information_schema.tables`, `columns`, `indexes` và `foreign keys` trên Supabase PostgreSQL.
4. **Kiểm tra an ninh & phân quyền (Security & Access Control Probing):** Rà soát các lỗ hổng OWASP Top 10 (Broken Object Level Authorization - BOLA/IDOR, Mass Assignment, XSS, Bypass Payment).

---

## 2. BẢNG CHI TIẾT ĐỘ BAO PHỦ CÁC THÀNH PHẦN (100% VERIFIED)

### 2.1. Phân hệ Frontend Pages (18/18 - 100%)
| Tên trang | Đường dẫn tệp | Trạng thái kiểm toán | Kết luận kiểm toán |
| :--- | :--- | :---: | :--- |
| `HomePage.jsx` | `frontend/src/pages/HomePage.jsx` | **Đã xác minh** | Phát hiện lỗi biến mất slider khi bấm tab "Mới mở bán" (FE-ISSUE-03). |
| `EventsPage.jsx` | `frontend/src/pages/EventsPage.jsx` | **Đã xác minh** | Bộ lọc danh mục, ngày, tỉnh/thành hoạt động đúng thiết kế. |
| `EventDetailsPage.jsx` | `frontend/src/pages/EventDetailsPage.jsx` | **Đã xác minh** | Render đúng bảng hạng vé, vị trí bản đồ, modal đặt vé. |
| `CheckoutPage.jsx` | `frontend/src/pages/CheckoutPage.jsx` | **Đã xác minh** | Hoạt động tốt với luồng VNPAY; cần bổ sung debounce chống double-click. |
| `ReceiptPage.jsx` | `frontend/src/pages/ReceiptPage.jsx` | **Đã xác minh** | **LỖI:** Là stub chuyển hướng sang `/my-tickets` (FE-ISSUE-02, MF-01). |
| `MyTicketsPage.jsx` | `frontend/src/pages/MyTicketsPage.jsx` | **Đã xác minh** | Tab ACTIVE/HISTORY, SVG QR code hiển thị tốt, hủy vé hoạt động tốt. |
| `NotificationsPage.jsx` | `frontend/src/pages/NotificationsPage.jsx` | **Đã xác minh** | Bộ lọc thông báo, xóa, đánh dấu đã đọc hoạt động bình thường. |
| `NewsPage.jsx` | `frontend/src/pages/NewsPage.jsx` | **Đã xác minh** | Danh sách bài viết tin tức, bộ lọc theo sự kiện hoạt động tốt. |
| `NewsDetailPage.jsx` | `frontend/src/pages/NewsDetailPage.jsx` | **Đã xác minh** | Render nội dung tin tức, ngày đăng, tác giả chuẩn xác. |
| `StarsPage.jsx` | `frontend/src/pages/StarsPage.jsx` | **Đã xác minh** | Danh mục nghệ sĩ hiển thị đúng; phụ thuộc vào dữ liệu in-memory. |
| `StarDetailPage.jsx` | `frontend/src/pages/StarDetailPage.jsx` | **Đã xác minh** | Hồ sơ 2 cột, tích xanh, nút theo dõi thời gian thực hoạt động tốt trên RAM. |
| `ProfilePage.jsx` | `frontend/src/pages/ProfilePage.jsx` | **Đã xác minh** | Cập nhật hồ sơ, đổi mật khẩu Bcrypt hoạt động an toàn. |
| `LoginPage.jsx` | `frontend/src/pages/LoginPage.jsx` | **Đã xác minh** | Validate form, lưu JWT vào localStorage hoạt động tốt. |
| `RegisterPage.jsx` | `frontend/src/pages/RegisterPage.jsx` | **Đã xác minh** | Đăng ký tài khoản khách/tổ chức hoạt động bình thường. |
| `OrganizerPage.jsx` | `frontend/src/pages/OrganizerPage.jsx` | **Đã xác minh** | Bảng Studio quản trị sự kiện, vé, bài viết hoạt động tốt. |
| `CreateEventPage.jsx` | `frontend/src/pages/CreateEventPage.jsx` | **Đã xác minh** | Tạo sự kiện đa bước; thiếu input `min_per_order`, `max_per_order`. |
| `AdminPage.jsx` | `frontend/src/pages/AdminPage.jsx` | **Đã xác minh** | Bảng điều hành tối cao; cảnh báo dung lượng chunk lớn (386kB). |
| `AdminEventDetailPage.jsx` | `frontend/src/pages/AdminEventDetailPage.jsx` | **Đã xác minh** | Kiểm duyệt sự kiện, duyệt LIVE, khóa PAUSED hoạt động tốt. |

---

### 2.2. Phân hệ Backend Routers & Controllers (19/19 - 100%)
| Phân hệ | Tên tệp | Trạng thái | Ghi chú kiểm toán |
| :--- | :--- | :---: | :--- |
| **Routers** | `auth.routes.js` | Đã xác minh | Đầy đủ endpoint đăng nhập, đăng ký, refresh token. |
| | `events.routes.js` | Đã xác minh | Đầy đủ 18 endpoint CRUD, duyệt, tiers, hold vé. |
| | `orders.routes.js` | Đã xác minh | Đầy đủ endpoint đặt vé, checkout, hủy đơn, hoàn tiền, biên lai. |
| | `admin.routes.js` | Đã xác minh | Endpoint điều hành, quản trị người dùng, hoàn tiền hàng loạt. |
| | `news.routes.js` | Đã xác minh | Đăng và quản lý tin tức truyền thông. |
| | `stars.routes.js` | Đã xác minh | Cổng danh bạ nghệ sĩ và theo dõi. |
| | `reports.routes.js` | Đã xác minh | Tiếp nhận và xử lý báo cáo vi phạm. |
| | `location.routes.js` | Đã xác minh | Danh mục địa lý 63 tỉnh/thành Việt Nam. |
| | `cron.routes.js` | Đã xác minh | Endpoint quét dọn đơn hết hạn và sự kiện kết thúc. |
| | `index.js` | Đã xác minh | Health check `/api/health`. |
| **Controllers** | `auth.controller.js` | Đã xác minh | Xác thực và kiểm soát phiên người dùng. |
| | `events.controller.js` | Đã xác minh | Quản lý vòng đời sự kiện. |
| | `orders.controller.js` | Đã xác minh | Xử lý đơn hàng, giữ chỗ và thanh toán. |
| | `admin.controller.js` | Đã xác minh | Điều phối chức năng quản trị viên. |
| | `news.controller.js` | Đã xác minh | Điều phối bài viết truyền thông. |
| | `stars.controller.js` | Đã xác minh | Điều phối thông tin nghệ sĩ. |
| | `reports.controller.js` | Đã xác minh | Xử lý khiếu nại báo cáo. |
| | `promos.controller.js` | Đã xác minh | Xử lý mã giảm giá. |
| | `tickets.controller.js` | Đã xác minh | Quản lý tồn kho vé. |

---

### 2.3. Phân hệ Backend Services (19/19 - 100%)
| Tên Service | Trạng thái | Đánh giá kiểm toán |
| :--- | :---: | :--- |
| `orders.service.js` | **Active** | 🔴 Phát hiện lỗ hổng thanh toán OFFLINE (BE-ISSUE-01, SEC-ISSUE-01). |
| `promos.service.js` | **Active** | 🟠 Phát hiện lỗi hạn dùng mặc định mã giảm giá (BE-ISSUE-02, BL-ISSUE-01). |
| `events.service.js` | **Active** | Vận hành chuẩn xác theo vòng đời SPEC v3.3.0. |
| `auth.service.js` | **Active** | Cần áp dụng whitelist chặt chẽ chống Mass Assignment (SEC-ISSUE-06). |
| `refund.service.js` | **Active** | Xử lý hoàn tiền trực tuyến và sổ cái ký quỹ chuẩn xác. |
| `stars.service.js` | **Active** | 🟡 Chạy in-memory trong RAM, chưa có bảng trong database (BE-ISSUE-04, DB-ISSUE-02). |
| `payment.service.js` | **Active** | Tích hợp VNPAY và Sandbox tốt; xử lý IPN idempotent an toàn. |
| `gateway-adapter.js` | **Active** | Adapter cổng thanh toán mở rộng tốt. |
| `admin.service.js` | **Active** | Tính toán KPI và đối soát chuẩn xác. |
| `attendee.service.js` | **Active** | Check-in QR code chống quét trùng lặp đạt chuẩn (BL-ISSUE-06). |
| `news.service.js` | **Active** | Quản lý tin tức hoạt động tốt. |
| `storage.service.js` | **Active** | Kết nối Supabase Storage upload ảnh tốt. |
| `reports.service.js` | **Active** | Xử lý báo cáo vi phạm tốt. |
| `notifications.service.js` | **Active** | Quản lý thông báo in-app tốt. |
| `announcements.service.js` | **Active** | Quản lý phát thanh toàn sàn tốt. |
| `location.service.js` | **Active** | Dữ liệu tỉnh thành chuẩn hóa tốt. |
| `recommendation.service.js` | **Active** | Gợi ý sự kiện hoạt động ổn định. |
| `seating.service.js` | 🔴 **DEAD CODE** | Mã nguồn thừa 397 dòng cần dọn dẹp (BE-ISSUE-03). |
| `waiting-room.service.js` | 🔴 **DEAD CODE** | Mã nguồn thừa 171 dòng cần dọn dẹp (BE-ISSUE-03). |

---

### 2.4. Phân hệ Cơ sở dữ liệu (21 Bảng / 21 Migration - 100%)
- **Bảng dữ liệu hoạt động:** 19/19 bảng chính thống được kiểm tra cấu trúc cột, khóa chính, khóa ngoại, chỉ mục.
- **Bảng bỏ hoang:** Phát hiện bảng `seat_reservations` (6 hàng) và `tickets` (132 hàng) không còn giá trị sử dụng.
- **Bảng còn thiếu:** Xác nhận chưa có bảng `stars` và `star_follows`.
- **Migrations:** Rà soát toàn bộ 21 tệp migration từ `001_initial_schema.sql` đến `021_sync_schema_with_codebase.sql`.

---

## 3. DANH SÁCH CÁC THÀNH PHẦN CHƯA THỂ KIỂM THỬ ĐẦY ĐỦ (UNVERIFIED)

| Thành phần | Lý do chưa thể kiểm thử 100% | Biện pháp thay thế đã áp dụng |
| :--- | :--- | :--- |
| **Giao dịch VNPAY Thật (Real Production Gateway)** | Không có tài khoản doanh nghiệp VNPAY Production thật và tài khoản ngân hàng thực tế để trừ tiền thật. | Đã kiểm thử qua VNPAY Sandbox Gateway và Mock Payment Gateway trực tuyến của hệ thống. |
| **Cổng Webhook IPN từ bên ngoài Internet** | Môi trường kiểm toán chạy cục bộ trên máy trạm (localhost), chưa mở cổng public qua ngrok/cloudflare tunnel để nhận IPN thật từ server VNPAY. | Đã kiểm thử bằng cách gọi trực tiếp request giả lập webhook nội bộ với đúng định dạng chữ ký HMAC-SHA512. |
