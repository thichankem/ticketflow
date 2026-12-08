# DANH MỤC THÀNH PHẦN TOÀN DIỆN CỦA DỰ ÁN (PROJECT INVENTORY)
## TICKETFLOW CORE SYSTEM (SPEC v3.3.0)

**Ngày cập nhật:** 24/11/2026  
**Độ bao phủ kiểm toán:** 100% Codebase

---

## 1. PHÂN HỆ FRONTEND (CLIENT-SIDE SPA)

Frontend được xây dựng bằng React 18, Vite v5.4.21, React Router DOM v6. Hỗ trợ đa ngôn ngữ (VI/EN) và đa chế độ giao diện (Dark/Light).

### 1.1. Danh mục các trang (Pages - 18 Pages)
| Tên tệp | Đường dẫn định tuyến (Route) | Vai trò truy cập (Role) | Chức năng nghiệp vụ chính |
| :--- | :--- | :--- | :--- |
| `HomePage.jsx` | `/` | Public / All | Trang chủ khám phá sự kiện, slider sự kiện sắp diễn ra, danh mục thể loại, banner nổi bật. |
| `EventsPage.jsx` | `/events` | Public / All | Danh sách sự kiện toàn sàn kèm bộ lọc nâng cao (thể loại, giá, ngày, tỉnh/thành), tìm kiếm từ khóa. |
| `EventDetailsPage.jsx` | `/events/:id` | Public / All | Chi tiết sự kiện, bảng giá vé (Tiers), chính sách hoàn tiền, bản đồ địa điểm, mở modal đặt vé. |
| `CheckoutPage.jsx` | `/checkout/:orderId` | Customer / Guest | Giỏ hàng, tóm tắt đơn giữ chỗ, nhập thông tin người tham dự, mã giảm giá, thanh toán VNPAY. |
| `ReceiptPage.jsx` | `/receipt/:publicId` | Public / Customer | Biên lai điện tử bảo mật (hiện đang là stub chuyển hướng sang `/my-tickets`). |
| `MyTicketsPage.jsx` | `/my-tickets` | Customer (ATTENDEE) | Quản lý vé cá nhân (Tab ACTIVE và HISTORY), hiển thị QR code vé SVG, yêu cầu hủy vé/hoàn tiền. |
| `NotificationsPage.jsx` | `/notifications` | Authenticated | Danh sách thông báo toàn diện, phân loại (SYSTEM, EVENT, ORDER), bộ lọc, đánh dấu đã đọc/xóa. |
| `NewsPage.jsx` | `/news` | Public / All | Trang tin tức, bài viết cập nhật từ Ban tổ chức và Quản trị viên, bộ lọc theo sự kiện. |
| `NewsDetailPage.jsx` | `/news/:id` | Public / All | Chi tiết bài viết tin tức, nội dung Markdown/HTML, thông tin tác giả và sự kiện liên quan. |
| `StarsPage.jsx` | `/stars` | Public / All | Cổng khám phá nghệ sĩ & ban tổ chức (Stars Directory), lọc theo vai trò (ARTIST/ORGANIZER), thể loại. |
| `StarDetailPage.jsx` | `/stars/:id` | Public / All | Hồ sơ nghệ sĩ/BTC: thông tin tiểu sử, tích xanh xác thực, nút theo dõi thời gian thực, timeline lịch diễn. |
| `ProfilePage.jsx` | `/profile` | Authenticated | Quản lý hồ sơ cá nhân, đổi họ tên, số điện thoại, avatar và đổi mật khẩu an toàn. |
| `LoginPage.jsx` | `/login` | Public (Unauthenticated) | Đăng nhập tài khoản bằng email/mật khẩu, ghi nhớ phiên, chuyển hướng theo vai trò. |
| `RegisterPage.jsx` | `/register` | Public (Unauthenticated) | Đăng ký tài khoản mới (mặc định vai trò ATTENDEE hoặc đăng ký ORGANIZER). |
| `OrganizerPage.jsx` | `/organizer` | Organizer / Admin | Bảng điều khiển Studio của Ban tổ chức: quản lý sự kiện, vé, doanh thu, người tham dự, bài viết. |
| `CreateEventPage.jsx` | `/organizer/events/new` | Organizer / Admin | Trình khởi tạo sự kiện mới đa bước: thông tin cơ bản, các hạng vé, chính sách hoàn tiền, hình ảnh. |
| `AdminPage.jsx` | `/admin` | Admin / Super Admin | Bảng quản trị tối cao: điều hành sàn, phê duyệt sự kiện, quản lý người dùng, xử lý báo cáo, thông báo phát thanh. |
| `AdminEventDetailPage.jsx` | `/admin/events/:id` | Admin / Super Admin | Chi tiết kiểm duyệt sự kiện, duyệt xuất bản (`LIVE`), khóa (`PAUSED`), hủy hoặc hoàn tiền hàng loạt. |

### 1.2. Danh mục Components & Tabs (37 Components)
- **Layouts & Khung điều hướng:** `AttendeeLayout.jsx`, `OrganizerLayout.jsx`, `AdminLayout.jsx`, `RoleSwitcherBar.jsx`.
- **Admin Components:** `AdminEventsTab.jsx`, `AdminOrdersTab.jsx`, `AdminUsersTab.jsx`, `AdminReportsTab.jsx`, `AdminAnnouncementsTab.jsx`, `AdminAnalyticsDashboard.jsx`.
- **Admin Analytics Charts:** `AnalyticsKpiCards.jsx`, `EventCreationBarChart.jsx`, `TrafficDistributionChart.jsx`, `UserGrowthAreaChart.jsx`.
- **Organizer Components:** `OrganizerEventsTab.jsx`, `OrganizerTiersTab.jsx`, `OrganizerAttendeesTab.jsx`, `OrganizerPromosTab.jsx`, `OrganizerPostsTab.jsx`.
- **Event Form Sections:** `EventForm.jsx`, `EventBasicSection.jsx`, `EventTiersSection.jsx`, `EventRefundSection.jsx`, `EventMediaSection.jsx`, `EventBlocksSection.jsx`.
- **Common & Modals:** `Modal.jsx`, `ConfirmModal.jsx`, `ReportModal.jsx`, `DataTable.jsx`, `DateRangePicker.jsx`, `SearchableProvinceSelect.jsx`, `StatusBadge.jsx`, `PageHeader.jsx`, `SliderSection.jsx`, `CategoryScrollNav.jsx`, `ImageUploader.jsx`, `NotificationBell.jsx`.
- **UI & Icons:** `BrandLogo.jsx`, `Icon.jsx`, `VectorAnimation.jsx`, `EmptyStateIllustration.jsx`, `actions.jsx`, `commerce.jsx`, `events.jsx`, `navigation.jsx`, `status.jsx`.

### 1.3. Contexts & Quản lý State toàn cục
- `AuthContext.jsx`: Quản lý phiên đăng nhập, JWT token, user profile, vai trò (`ATTENDEE`, `ORGANIZER`, `ADMIN`).
- `LanguageContext.jsx`: Đa ngôn ngữ (Tiếng Việt `vi` / Tiếng Anh `en`), lưu `localStorage`.
- `ThemeContext.jsx`: Giao diện Sáng (`light`) / Tối (`dark`), đồng bộ `data-theme` trên thẻ `<html>`.
- `CartContext.jsx`: Quản lý giỏ hàng tạm thời và đồng bộ giữ chỗ vé.
- `NotificationContext.jsx`: Trạng thái chuông thông báo, số thông báo chưa đọc, polling/làm mới.

### 1.4. Client Service & Networking
- `frontend/src/services/api.js`: Bộ bọc HTTP Fetch chuẩn hóa, tự động gán Bearer Token, AbortController timeout 15s, xử lý `ApiError`.

---

## 2. PHÂN HỆ BACKEND (REST API SERVICES)

Backend viết bằng Node.js v20+, ES Modules, Express Router, cấu trúc Controller-Service-DB.

### 2.1. Cấu hình & Khởi chạy (Entrypoints & Config)
- `backend/src/server.js`: Khởi chạy HTTP server trên port chỉ định (mặc định 3000).
- `backend/src/app.js`: Cấu hình Express app, CORS, Helmet, JSON body parser, request logger, đăng ký toàn bộ routes và error handling middleware.
- `backend/src/config/db.js`: Quản lý kết nối PostgreSQL qua `pg.Pool`, hỗ trợ query có timeout, transaction helper (`withTransaction`).
- `backend/src/config/supabase.js`: Khởi tạo Supabase client phục vụ lưu trữ ảnh (Bucket `event-images`).

### 2.2. Danh mục Routers (`backend/src/routes/*.routes.js` - 10 Routers)
| Tên Router | Tiền tố Endpoint | Số lượng Endpoint | Phạm vi phụ trách |
| :--- | :--- | :---: | :--- |
| `auth.routes.js` | `/api/auth` | 6 | Đăng nhập, đăng ký, đăng xuất, lấy profile, đổi mật khẩu, refresh token. |
| `events.routes.js` | `/api/events` | 18 | CRUD sự kiện, danh sách công khai, duyệt sự kiện, quản lý hạng vé, giữ chỗ, người tham dự. |
| `orders.routes.js` | `/api/orders` | 10 | Tạo đơn giữ chỗ, checkout, xác nhận thanh toán, hoàn tiền, tra cứu biên lai công khai. |
| `admin.routes.js` | `/api/admin` | 14 | Thống kê sàn, quản lý người dùng, khóa/mở tài khoản, hoàn tiền hàng loạt, thông báo hệ thống. |
| `news.routes.js` | `/api/news` | 6 | Đăng tin tức, cập nhật bài viết của BTC, danh sách tin công khai. |
| `stars.routes.js` | `/api/stars` | 4 | Danh bạ nghệ sĩ, chi tiết hồ sơ, toggle follow nghệ sĩ. |
| `reports.routes.js` | `/api/reports` | 4 | Gửi báo cáo vi phạm từ khán giả, admin xử lý và cập nhật trạng thái báo cáo. |
| `location.routes.js` | `/api/location` | 3 | Lấy danh mục 63 tỉnh/thành phố và quận/huyện Việt Nam. |
| `cron.routes.js` | `/api/cron` | 2 | Tác vụ tự động giải phóng vé hết hạn giữ chỗ và kiểm tra sự kiện kết thúc. |
| `index.js` | `/api` | 1 | Healthcheck endpoint (`/api/health`). |

### 2.3. Danh mục Controllers (`backend/src/controllers/*.controller.js` - 9 Controllers)
- `auth.controller.js`
- `events.controller.js`
- `orders.controller.js`
- `admin.controller.js`
- `news.controller.js`
- `stars.controller.js`
- `reports.controller.js`
- `promos.controller.js`
- `tickets.controller.js`

### 2.4. Danh mục Services (`backend/src/services/*.service.js` - 19 Services)
| Tên Service | Trạng thái | Dòng mã | Mục đích nghiệp vụ |
| :--- | :---: | :---: | :--- |
| `orders.service.js` | **Active** | 1,336 | Đặt vé, giữ chỗ (holds), thanh toán, hoàn tiền, sinh mã vạch vé, xuất biên lai. |
| `events.service.js` | **Active** | 890 | Quản lý vòng đời sự kiện (`DRAFT`, `PENDING_REVIEW`, `LIVE`, `PAUSED`, `ENDED`, `CANCELLED`). |
| `auth.service.js` | **Active** | 650 | Xác thực người dùng, Bcrypt hash mật khẩu, cấp phát JWT Token. |
| `refund.service.js` | **Active** | 980 | Tính toán điều kiện hoàn tiền, cập nhật bảng escrow, giải phóng vé kho. |
| `admin.service.js` | **Active** | 350 | Thống kê KPI, điều hành sàn, quản trị người dùng, khóa sự kiện. |
| `attendee.service.js` | **Active** | 420 | Quản lý danh sách người tham dự, check-in tại cổng qua QR code. |
| `promos.service.js` | **Active** | 453 | Khởi tạo mã giảm giá, kiểm tra điều kiện áp dụng, kiểm tra số lượt và hạn dùng. |
| `news.service.js` | **Active** | 780 | Đăng bài truyền thông, tin tức sự kiện từ Organizer. |
| `stars.service.js` | **Active (In-Memory)** | 561 | Cung cấp danh sách và hồ sơ nghệ sĩ (Lưu trong RAM, chưa có bảng DB). |
| `payment.service.js` | **Active** | 680 | Khởi tạo giao dịch VNPAY, xử lý IPN Webhook, đối soát giao dịch. |
| `gateway-adapter.js` | **Active** | 720 | Adapter tích hợp đa cổng thanh toán (VNPAY, Sandbox online). |
| `storage.service.js` | **Active** | 490 | Upload và tối ưu hóa ảnh banner, avatar lên Supabase Storage. |
| `tickets.service.js` | **Active** | 310 | Quản lý hạng vé (Tiers), kiểm tra tồn kho vé thời gian thực. |
| `reports.service.js` | **Active** | 280 | Tiếp nhận khiếu nại, báo cáo gian lận từ khán giả. |
| `notifications.service.js` | **Active** | 110 | Tạo và gửi thông báo in-app cho người dùng. |
| `announcements.service.js` | **Active** | 170 | Phát thanh thông báo toàn hệ thống từ Super Admin. |
| `location.service.js` | **Active** | 220 | Dữ liệu địa lý hành chính Việt Nam. |
| `recommendation.service.js` | **Active** | 140 | Thuật toán gợi ý sự kiện liên quan trên trang chủ. |
| `seating.service.js` | 🔴 **DEAD CODE** | 397 | Logic chọn ghế chi tiết (Đã bị loại bỏ theo đặc tả Open Seating). |
| `waiting-room.service.js` | 🔴 **DEAD CODE** | 171 | Phòng chờ ảo in-memory (Không được bất kỳ controller nào sử dụng). |

### 2.5. Danh mục Middlewares & Utilities
- **Middlewares:** `auth.middleware.js` (Verify JWT Bearer), `rbac.middleware.js` (Role-Based Access Control), `rate-limiter.middleware.js` (Chống spam/DDoS), `sanitizer.middleware.js` (XSS Sanitizer làm sạch đầu vào), `error.middleware.js` (Global Exception Handler).
- **Utilities:** `jwt.js` (Ký và giải mã token), `currency.js` (Chuẩn hóa tiền tệ VND), `token.js` (Sinh mã ngẫu nhiên cho guest orders), `csv.js` (Xuất file danh sách người tham dự).

---

## 3. PHÂN HỆ CƠ SỞ DỮ LIỆU (POSTGRESQL DATABASE)

### 3.1. Bảng dữ liệu chính thống (Active Schema Tables - 19 Tables)
1. `users`: Tài khoản người dùng (Khách hàng, Ban tổ chức, Quản trị viên).
2. `accounts`: Tổ chức / Pháp nhân sở hữu sự kiện (Tiền tệ chuẩn `VND`, Timezone `Asia/Ho_Chi_Minh`).
3. `account_users`: Bảng nối phân quyền người dùng trong tổ chức.
4. `organizers`: Hồ sơ chi tiết của Ban tổ chức.
5. `events`: Thông tin sự kiện, trạng thái, địa điểm, thời gian, chính sách hoàn tiền.
6. `ticket_tiers`: Các hạng vé của sự kiện, giá tiền, số lượng mở bán, số lượng còn lại, hạn mức mỗi đơn.
7. `orders`: Đơn đặt vé, trạng thái (`RESERVED`, `PENDING_PAYMENT`, `COMPLETED`, `CANCELLED`, `REFUNDED`), tổng tiền, mã giao dịch.
8. `order_items`: Chi tiết các hạng vé trong đơn hàng.
9. `attendees`: Danh sách vé điện tử của người tham dự, mã vạch (`TKT-...`), trạng thái check-in.
10. `promo_codes`: Mã giảm giá của sự kiện (Số tiền/Phần trăm, hạn mức sử dụng, hạn dùng).
11. `promo_code_usages`: Lịch sử áp dụng mã giảm giá của từng đơn hàng.
12. `reports`: Báo cáo vi phạm và khiếu nại từ khán giả gửi tới quản trị viên.
13. `news_posts`: Bài viết tin tức truyền thông từ Organizer và Admin.
14. `notifications`: Thông báo in-app gửi tới từng người dùng.
15. `announcements`: Thông báo phát thanh toàn sàn từ Super Admin.
16. `escrow_accounts`: Tài khoản ký quỹ tạm giữ doanh thu sự kiện phục vụ đối soát và hoàn tiền.
17. `escrow_deficit_ledger`: Sổ cái ghi nhận thâm hụt ký quỹ khi có hoàn tiền vượt số dư.
18. `refund_requests`: Nhật ký yêu cầu hoàn tiền và trạng thái xử lý hoàn tiền.
19. `event_images`: Danh mục lưu trữ siêu dữ liệu hình ảnh của sự kiện.

### 3.2. Bảng dữ liệu bỏ hoang / Rác (Legacy & Orphaned Tables)
- `seat_reservations`: Chứa 6 bản ghi cũ từ thời điểm thử nghiệm chọn số ghế. Hiện tại hệ thống vận hành 100% Open Seating, bảng này không còn tác dụng.
- `tickets`: View/Bảng cũ sao chép từ `ticket_tiers`, không còn dùng trong mã nguồn mới.
- **Bảng còn thiếu trong DB:** Chưa có bảng `stars` và `star_follows` trong PostgreSQL; hiện tại toàn bộ module Stars chạy in-memory trong RAM server.

---

## 4. TỔNG HỢP CÁC BỘ KIỂM THỬ (TEST INVENTORY)

| Phân loại kiểm thử | Tệp thực thi | Số lượng Test Case | Phạm vi bao phủ |
| :--- | :--- | :---: | :--- |
| **System E2E Lifecycle** | `tests/run-e2e.js` | 155 | Toàn bộ vòng đời: Đăng ký -> Tạo sự kiện -> Hạng vé -> Promo -> Hold vé -> Checkout -> QR Code -> Check-in -> Hoàn tiền. |
| **UI/UX & Behavioral E2E** | `tests/e2e-ui-ux.test.js` | 230 | Kiểm tra 21 phân vùng tính năng giao diện, responsive, modal, tab, validate form, IDOR isolation, XSS protection. |
| **Backend Unit & Integration** | `backend/tests/**/*.test.js` | 137 | Kiểm tra từng service riêng biệt: Auth, Events, Orders, Refunds, Promos, RBAC, Data Validation. |
| **Asset Forensics** | `tests/e2e/assets/verify_all.py` | 4 Tiers | Kiểm tra tính toàn vẹn của 600 asset chuẩn (Banners, SVG Illustrations, Handbook Docs) và lịch sử Git. |
