# 04. TỪ ĐIỂN DỮ LIỆU TOÀN DIỆN (COMPREHENSIVE DATA DICTIONARY)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (Enterprise Standard)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. PHÂN HỆ DANH TÍNH, TÀI KHOẢN & NGƯỜI THUÊ (IAM & TENANT)

### 1.1. Bảng `accounts` (Tổ chức / Tenant Boundary)
Lưu trữ thông tin tổ chức, người thuê (tenant) vận hành trên nền tảng TicketFlow.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Định danh nội bộ duy nhất của tổ chức |
| `name` | `VARCHAR(255)` | NO | `NULL` | | Tên pháp nhân hoặc tên thương hiệu tổ chức |
| `email` | `VARCHAR(255)` | NO | `NULL` | | Email liên hệ và thanh toán chính thức của tổ chức |
| `currency_code` | `VARCHAR(3)` | NO | `'VND'` | | Tiền tệ thanh toán mặc định của tổ chức (chuẩn VND) |
| `timezone` | `VARCHAR(64)` | NO | `'UTC'` | | Múi giờ hoạt động mặc định của tổ chức |
| `short_id` | `VARCHAR(32)` | NO | `NULL` | `UNIQUE` | Mã định danh công khai ngắn (ví dụ: `acc_admin`, `acc_org`) |
| `stripe_account_id` | `VARCHAR(50)` | YES | `NULL` | | Mã tài khoản Stripe Connect (nếu tích hợp quốc tế) |
| `stripe_connect_setup_complete` | `BOOLEAN` | NO | `FALSE` | | Cờ trạng thái đã hoàn tất cài đặt cổng kết nối |
| `is_suspended` | `BOOLEAN` | NO | `FALSE` | | Cờ trạng thái bị quản trị viên sàn đình chỉ hoạt động |
| `account_verified_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm tổ chức được xác minh định danh (KYC) |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm khởi tạo bản ghi trong cơ sở dữ liệu |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật thông tin gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm (soft delete) nếu có |

---

### 1.2. Bảng `users` (Tài khoản người dùng toàn hệ thống)
Lưu trữ thông tin xác thực, hồ sơ cá nhân và vai trò RBAC của tất cả người dùng.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Định danh nội bộ duy nhất của người dùng |
| `email` | `VARCHAR(255)` | NO | `NULL` | `UNIQUE` | Địa chỉ email đăng nhập (chuẩn hóa chữ thường) |
| `password` | `VARCHAR(255)` | NO | `NULL` | | Mật khẩu mã hóa một chiều bằng thuật toán Bcrypt |
| `first_name` | `VARCHAR(100)` | NO | `NULL` | | Tên đệm và tên chính của người dùng |
| `last_name` | `VARCHAR(100)` | YES | `NULL` | | Họ của người dùng |
| `role` | `VARCHAR(30)` | NO | `'ATTENDEE'` | `CHECK (role IN ('ATTENDEE','ORGANIZER','ADMIN'))` | Vai trò hệ thống trong mô hình RBAC 3 cấp |
| `account_id` | `BIGINT` | YES | `NULL` | `FK -> accounts(id) ON DELETE SET NULL` | Tổ chức mà người dùng này quản lý hoặc thuộc về |
| `phone` | `VARCHAR(50)` | YES | `NULL` | | Số điện thoại liên hệ cá nhân |
| `timezone` | `VARCHAR(64)` | NO | `'UTC'` | | Múi giờ ưa thích của người dùng |
| `locale` | `VARCHAR(10)` | NO | `'vi'` | | Ngôn ngữ giao diện người dùng ưa thích (`vi`, `en`) |
| `email_verified_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xác thực email kích hoạt tài khoản |
| `pending_email` | `VARCHAR(255)` | YES | `NULL` | | Email mới đang chờ xác thực khi đổi địa chỉ email |
| `remember_token` | `VARCHAR(100)` | YES | `NULL` | | Token ghi nhớ đăng nhập dài hạn |
| `is_suspended` | `BOOLEAN` | NO | `FALSE` | | Cờ khóa tài khoản do Quản trị viên sàn ban hành |
| `avatar_url` | `TEXT` | YES | `NULL` | | Đường dẫn URL hoặc file ảnh đại diện đại chúng |
| `description` | `TEXT` | YES | `NULL` | | Tiểu sử / Bio giới thiệu bản thân |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm đăng ký tài khoản |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật hồ sơ cá nhân gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm tài khoản |

---

### 1.3. Bảng `account_users` (Liên kết thành viên tổ chức - Multi-tenant Membership)
Quản lý quyền hạn chi tiết của từng người dùng trong phạm vi một tài khoản tổ chức.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính của bản ghi thành viên |
| `account_id` | `BIGINT` | NO | `NULL` | `FK -> accounts(id) ON DELETE CASCADE` | Mã tổ chức liên kết |
| `user_id` | `BIGINT` | NO | `NULL` | `FK -> users(id) ON DELETE CASCADE` | Mã người dùng tham gia tổ chức |
| `role` | `VARCHAR(50)` | NO | `'ORGANIZER'` | | Vai trò bên trong tổ chức (`ORGANIZER`, `ADMIN`) |
| `is_account_owner` | `BOOLEAN` | NO | `FALSE` | | Cờ xác định chủ sở hữu sáng lập tài khoản tổ chức |
| `status` | `VARCHAR(40)` | NO | `'ACTIVE'` | | Trạng thái tư cách thành viên (`ACTIVE`, `INVITED`, `SUSPENDED`) |
| `invited_by_user_id`| `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Người dùng đã gửi lời mời gia nhập |
| `last_login_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm đăng nhập gần nhất vào tổ chức này |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm tạo liên kết |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật quyền hạn gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm hủy tư cách thành viên |

---

### 1.4. Bảng `organizers` (Hồ sơ công khai Ban tổ chức)
Chứa thông tin giới thiệu thương hiệu của Ban tổ chức hiển thị trên trang chi tiết sự kiện và cổng Stars.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính hồ sơ Ban tổ chức |
| `account_id` | `BIGINT` | NO | `NULL` | `FK -> accounts(id) ON DELETE CASCADE` | Tổ chức sở hữu hồ sơ thương hiệu này |
| `name` | `VARCHAR(255)` | NO | `NULL` | | Tên hiển thị công khai của Ban tổ chức |
| `email` | `VARCHAR(255)` | NO | `NULL` | | Email chăm sóc khách hàng công khai của Ban tổ chức |
| `phone` | `VARCHAR(50)` | YES | `NULL` | | Hotline liên hệ hiển thị cho khách mua vé |
| `website` | `VARCHAR(255)` | YES | `NULL` | | Trang web chính thức của Ban tổ chức |
| `description` | `TEXT` | YES | `NULL` | | Đoạn văn bản giới thiệu năng lực Ban tổ chức |
| `currency` | `VARCHAR(3)` | NO | `'VND'` | | Tiền tệ mặc định niêm yết (chuẩn VND) |
| `timezone` | `VARCHAR(64)` | NO | `'UTC'` | | Múi giờ vận hành sự kiện |
| `status` | `VARCHAR(30)` | NO | `'ACTIVE'` | | Trạng thái công khai của Ban tổ chức |
| `avatar_url` | `TEXT` | YES | `NULL` | | Logo thương hiệu Ban tổ chức |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm khởi tạo hồ sơ |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm ẩn hồ sơ |

---

## 2. PHÂN HỆ SỰ KIỆN & CẤU HÌNH (EVENTS & SETTINGS)

### 2.1. Bảng `events` (Thực thể sự kiện trung tâm)
Lưu trữ thông tin chi tiết, trạng thái vòng đời, nội dung giới thiệu và phương tiện truyền thông của sự kiện.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Định danh duy nhất của sự kiện |
| `short_id` | `VARCHAR(32)` | NO | `NULL` | `UNIQUE` | Mã công khai rút gọn (ví dụ: `ev_991823`) |
| `slug` | `VARCHAR(255)` | NO | `NULL` | | Đường dẫn thân thiện SEO (URL slug) |
| `account_id` | `BIGINT` | NO | `NULL` | `FK -> accounts(id) ON DELETE CASCADE` | Tổ chức sở hữu và thu doanh thu sự kiện |
| `organizer_id` | `BIGINT` | YES | `NULL` | `FK -> organizers(id) ON DELETE SET NULL` | Hồ sơ Ban tổ chức liên kết hiển thị |
| `user_id` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Tài khoản cá nhân người trực tiếp tạo sự kiện |
| `title` | `VARCHAR(255)` | NO | `NULL` | | Tên tiêu đề sự kiện |
| `description` | `TEXT` | YES | `NULL` | | Đoạn mô tả vắn tắt hoặc chi tiết sự kiện |
| `status` | `VARCHAR(30)` | NO | `'DRAFT'` | `CHECK (status IN ('DRAFT','LIVE','PAUSED','COMPLETED','CANCELLED','ARCHIVED'))` | Trạng thái vòng đời sự kiện |
| `type` | `VARCHAR(30)` | NO | `'SINGLE'` | `CHECK (type IN ('SINGLE','RECURRING'))` | Loại sự kiện (Diễn ra 1 lần hoặc định kỳ) |
| `category` | `VARCHAR(50)` | NO | `'MUSIC'` | `CHECK (category IN ('TECH','MUSIC','SPORTS','FILM','COMMUNITY','BUSINESS','DESIGN','FOOD','ENTERTAINMENT','EDUCATION','OTHER'))` | Phân loại thể loại sự kiện |
| `currency` | `VARCHAR(3)` | NO | `'VND'` | | Tiền tệ bán vé chính thức (chuẩn VND) |
| `commission_rate` | `NUMERIC(4,2)`| NO | `5.00` | `CHECK (commission_rate >= 0.00 AND commission_rate <= 100.00)` | Tỷ lệ hoa hồng nền tảng thu (%) |
| `location` | `VARCHAR(255)` | YES | `NULL` | | Địa chỉ bằng chữ chi tiết nơi diễn ra sự kiện |
| `province_code` | `VARCHAR(10)` | YES | `'HCM'` | | Mã tỉnh thành (HN, HCM, DN, v.v.) để tìm kiếm |
| `location_name` | `VARCHAR(255)` | YES | `NULL` | | Tên khán phòng / Trung tâm hội nghị |
| `start_date` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm bắt đầu diễn ra sự kiện |
| `end_date` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm kết thúc sự kiện |
| `cover` | `TEXT` | YES | `NULL` | | Ảnh bìa đại diện của sự kiện (WebP/SVG) |
| `banner` | `TEXT` | YES | `NULL` | | Biểu ngữ góc rộng hiển thị đầu trang chi tiết |
| `tags` | `TEXT[]` | YES | `'{}'::text[]` | | Mảng các nhãn gắn thẻ chủ đề sự kiện |
| `blog_content` | `JSONB` | YES | `'[]'::jsonb` | | Danh sách các khối nội dung rich blocks |
| `pdf_attachments`| `JSONB` | YES | `'[]'::jsonb` | | Danh sách siêu dữ liệu tệp PDF đính kèm |
| `refund_policy` | `JSONB` | YES | `{"allow_refund": true, ...}` | | Quy định hoàn tiền cấu hình riêng cho sự kiện |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm tạo sự kiện |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm chỉnh sửa gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm sự kiện |

---

### 2.2. Bảng `event_settings` (Cấu hình thanh toán & giao diện sự kiện 1:1)
Mở rộng cấu hình chi tiết cho từng sự kiện, đảm bảo phân tách rõ ràng với bảng chính `events`.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính cấu hình |
| `event_id` | `BIGINT` | NO | `NULL` | `UNIQUE, FK -> events(id) ON DELETE CASCADE` | Sự kiện được áp dụng cấu hình (Quan hệ 1:1) |
| `order_timeout_in_minutes` | `INTEGER` | NO | `15` | | Hạn mức thời gian giữ kho vé cho mỗi đơn (phút) |
| `require_attendee_details` | `BOOLEAN` | NO | `TRUE` | | Yêu cầu nhập họ tên từng người đi cùng |
| `attendee_details_collection_method` | `VARCHAR(20)` | NO | `'PER_TICKET'` | | Thu thập thông tin theo từng vé (`PER_TICKET`) hay theo đơn (`PER_ORDER`) |
| `payment_providers` | `JSONB` | NO | `'["ONLINE_SANDBOX", "VNPAY"]'::jsonb` | | Danh sách cổng thanh toán trực tuyến được mở |
| `price_display_mode` | `VARCHAR(20)`| NO | `'INCLUSIVE'` | | Hiển thị giá đã gồm thuế hay chưa gồm thuế |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm tạo cấu hình |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật cấu hình |

---

## 3. PHÂN HỆ HẠNG VÉ & MÃ KHUYẾN MÃI (TIERS & PROMOTIONS)

### 3.1. Bảng `ticket_tiers` (Quản lý hạng vé & kho vé nguyên tử)
Trọng tâm quản lý năng lực đón tiếp, giá niêm yết và số lượng vé khả dụng được trừ nguyên tử.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Mã định danh hạng vé |
| `event_id` | `BIGINT` | NO | `NULL` | `FK -> events(id) ON DELETE CASCADE` | Sự kiện phát hành hạng vé này |
| `title` | `VARCHAR(255)` | NO | `NULL` | | Tên hạng vé (ví dụ: `Vé Phổ Thông`, `Vé VIP`) |
| `description` | `TEXT` | YES | `NULL` | | Quyền lợi đi kèm của hạng vé |
| `price` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (price >= 0.00)` | Giá vé niêm yết (VND), vé Free = 0 |
| `type` | `VARCHAR(20)` | NO | `'PAID'` | `CHECK (type IN ('PAID','FREE','DONATION','TIERED'))` | Tính chất hạng vé |
| `initial_quantity` | `INTEGER` | NO | `NULL` | `CHECK (initial_quantity >= 0)` | Tổng số vé mở bán ban đầu của hạng này |
| `remaining_quantity` | `INTEGER` | NO | `NULL` | `CHECK (remaining_quantity >= 0 AND <= initial_quantity)` | Số vé còn lại trong kho được trừ nguyên tử |
| `min_per_order` | `INTEGER` | NO | `1` | | Số lượng vé tối thiểu được chọn trong 1 đơn |
| `max_per_order` | `INTEGER` | NO | `10` | `CHECK (min_per_order <= max_per_order)` | Số lượng vé tối đa được chọn trong 1 đơn |
| `is_hidden` | `BOOLEAN` | NO | `FALSE` | | Ẩn hạng vé khỏi trang công chúng |
| `sort_order` | `INTEGER` | NO | `1` | | Thứ tự ưu tiên sắp xếp hiển thị |
| `sale_start_date` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm bắt đầu mở bán hạng vé này |
| `sale_end_date` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm đóng bán hạng vé này |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm khởi tạo hạng vé |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật hạng vé |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm hạng vé |

---

### 3.2. Bảng `promo_codes` (Mã giảm giá & Coupon)
Lưu trữ quy tắc chiết khấu đơn hàng và giới hạn số lượt áp dụng.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính mã giảm giá |
| `event_id` | `BIGINT` | NO | `NULL` | `FK -> events(id) ON DELETE CASCADE` | Sự kiện áp dụng mã giảm giá |
| `code` | `VARCHAR(50)` | NO | `NULL` | `UNIQUE (event_id, code)` | Chuỗi ký tự mã giảm giá (viết hoa) |
| `discount_type` | `VARCHAR(20)` | NO | `'PERCENTAGE'` | `CHECK (discount_type IN ('PERCENTAGE','FIXED','NONE'))` | Phương thức giảm (% hay số tiền cố định) |
| `discount` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (discount >= 0.00)` | Giá trị giảm (% từ 1-100 hoặc tiền VND) |
| `discount_applies_to` | `VARCHAR(20)`| NO | `'EACH_PRODUCT'`| | Áp dụng trên cả đơn hay trên từng vé đủ điều kiện |
| `applicable_ticket_ids`| `JSONB` | YES | `NULL` | | Mảng danh sách các hạng vé được phép giảm |
| `max_allowed_usages` | `INTEGER` | YES | `NULL` | | Số lượt dùng tối đa được phép trước khi hết mã |
| `order_usage_count` | `INTEGER` | NO | `0` | `CHECK (order_usage_count >= 0 AND (max_allowed_usages IS NULL OR order_usage_count <= max_allowed_usages))` | Đếm số lượt đã được sử dụng thành công |
| `expiry_date` | `TIMESTAMPTZ` | YES | `NULL` | | Ngày giờ hết hạn sử dụng của mã |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm tạo mã |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm sửa mã |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm hủy mã |

---

## 4. PHÂN HỆ ĐƠN HÀNG, THANH TOÁN & SỔ CÁI (ORDERS & FINANCE)

### 4.1. Bảng `orders` (Quản lý đơn hàng mua vé)
Quản lý chu trình đặt vé, giữ chỗ 15 phút, số tiền tài chính và kết quả xử lý.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Mã định danh nội bộ đơn hàng |
| `short_id` | `VARCHAR(32)` | NO | `NULL` | `UNIQUE` | Mã đơn hàng công khai gửi cho khách (ví dụ: `TF-ORD-8812`) |
| `public_id` | `VARCHAR(64)` | NO | `NULL` | `UNIQUE` | Token chuỗi ngẫu nhiên bảo mật truy cập biên nhận |
| `event_id` | `BIGINT` | NO | `NULL` | `FK -> events(id) ON DELETE CASCADE` | Sự kiện của đơn hàng |
| `user_id` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Người dùng đã đăng nhập khi mua (nếu có) |
| `first_name` | `VARCHAR(100)` | YES | `NULL` | | Tên người đặt mua chính |
| `last_name` | `VARCHAR(100)` | YES | `NULL` | | Họ người đặt mua chính |
| `email` | `VARCHAR(255)` | YES | `NULL` | | Email nhận vé điện tử và biên nhận thanh toán |
| `status` | `VARCHAR(30)` | NO | `'RESERVED'` | `CHECK (status IN ('RESERVED','PENDING_PAYMENT','COMPLETED','CANCELLED','EXPIRED','REFUNDED','EXPIRED_PAYMENT_PENDING_REFUND','ABANDONED'))` | Trạng thái vòng đời đơn hàng |
| `payment_status` | `VARCHAR(30)` | NO | `'AWAITING_PAYMENT'`| `CHECK (payment_status IN ('UNPAID','AWAITING_PAYMENT','PAYMENT_RECEIVED','NO_PAYMENT_REQUIRED','PAYMENT_FAILED','REFUNDED','LATE_PAYMENT_CAPTURED'))` | Trạng thái thanh toán của đơn hàng |
| `payment_gateway` | `VARCHAR(50)` | YES | `NULL` | `CHECK (payment_gateway IS NULL OR payment_gateway IN ('VNPAY','MOMO','STRIPE','GATEWAY_ONLINE','ONLINE_SANDBOX','FREE'))` | Cổng thanh toán được lựa chọn |
| `currency` | `VARCHAR(3)` | NO | `'VND'` | `CHECK (currency IN ('VND','USD'))` | Đơn vị tiền tệ chính thức của đơn |
| `subtotal` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (subtotal >= 0.00)` | Tổng giá trị vé trước khi giảm |
| `discount_amount` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (discount_amount >= 0.00)` | Số tiền được giảm trừ từ mã khuyến mãi |
| `total_tax` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (total_tax >= 0.00)` | Tiền thuế GTGT tính thêm (nếu có) |
| `total_fee` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (total_fee >= 0.00)` | Phí dịch vụ hoặc tiện ích phụ trợ |
| `total_gross` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (total_gross >= 0.00)` | Tổng số tiền thanh toán thực tế cuối cùng |
| `total_refunded` | `NUMERIC(14,2)`| NO | `0.00` | `CHECK (total_refunded >= 0.00)` | Tổng số tiền đã hoàn trả cho đơn hàng này |
| `promo_code_id` | `BIGINT` | YES | `NULL` | `FK -> promo_codes(id) ON DELETE SET NULL` | Mã giảm giá đã áp dụng |
| `promo_code` | `VARCHAR(50)` | YES | `NULL` | | Bản sao chuỗi mã giảm giá tại thời điểm mua |
| `session_secret_hash` | `VARCHAR(64)` | YES | `NULL` | | Băm bí mật phiên khách vãng lai bảo vệ chống IDOR |
| `payment_transaction_id`| `VARCHAR(255)`| YES | `NULL` | | Mã giao dịch nhà cung cấp cổng thanh toán trả về |
| `provider_txn_ref`| `VARCHAR(100)`| YES | `NULL` | | Mã giao dịch gửi sang cổng thanh toán đối soát |
| `refund_status` | `VARCHAR(30)` | YES | `'NONE'` | | Tiến độ hoàn tiền (`NONE`, `PROCESSING`, `SUCCEEDED`) |
| `refund_idempotency_key`| `VARCHAR(100)`| YES | `NULL` | `UNIQUE WHERE NOT NULL` | Khóa chống lặp giao dịch hoàn tiền |
| `reserved_until` | `TIMESTAMPTZ` | YES | `NULL` | | Mốc thời gian hết hạn giữ chỗ vé 15 phút |
| `inventory_released_at`| `TIMESTAMPTZ`| YES | `NULL` | | Thời điểm hệ thống đã hoàn trả vé về kho khả dụng |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm bắt đầu tạo đơn giữ chỗ |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật trạng thái đơn gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm đơn hàng |

---

### 4.2. Bảng `order_items` (Chi tiết hạng vé trong đơn hàng)
Lưu danh sách các hạng vé, đơn giá và số lượng được mua trong mỗi đơn hàng.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính dòng chi tiết đơn hàng |
| `order_id` | `BIGINT` | NO | `NULL` | `FK -> orders(id) ON DELETE CASCADE` | Đơn hàng sở hữu dòng sản phẩm này |
| `ticket_tier_id` | `BIGINT` | NO | `NULL` | `FK -> ticket_tiers(id) ON DELETE RESTRICT` | Hạng vé được mua |
| `item_name` | `VARCHAR(255)` | NO | `NULL` | | Tên hạng vé tại thời điểm mua |
| `quantity` | `INTEGER` | NO | `NULL` | `CHECK (quantity > 0)` | Số lượng vé mua |
| `price` | `NUMERIC(14,2)`| NO | `NULL` | `CHECK (price >= 0.00)` | Đơn giá tại thời điểm mua |
| `total_gross` | `NUMERIC(14,2)`| NO | `NULL` | `CHECK (total_gross >= 0.00)` | Tổng thành tiền của dòng vé này |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm tạo dòng đơn hàng |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật gần nhất |

---

### 4.3. Bảng `payment_transactions` (Lịch sử giao dịch thanh toán chuẩn hóa 3NF)
Bảng ghi nhận nhật ký mọi lần thanh toán qua cổng thanh toán trực tuyến, đáp ứng chuẩn kiểm toán ngân hàng.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính của giao dịch thanh toán |
| `order_id` | `BIGINT` | NO | `NULL` | `FK -> orders(id) ON DELETE CASCADE` | Đơn hàng phát sinh giao dịch thanh toán |
| `transaction_reference` | `VARCHAR(120)`| NO | `NULL` | `UNIQUE` | Mã giao dịch phía cổng thanh toán cấp (`vnp_TransactionNo`) |
| `provider` | `VARCHAR(50)` | NO | `NULL` | `CHECK (provider IN ('VNPAY','MOMO','STRIPE','ONLINE_SANDBOX','FREE'))` | Tên nhà cung cấp cổng thanh toán |
| `provider_txn_ref` | `VARCHAR(100)`| YES | `NULL` | | Mã đối soát đơn hàng phía TicketFlow gửi sang cổng |
| `amount` | `NUMERIC(15,2)`| NO | `NULL` | `CHECK (amount >= 0.00)` | Số tiền thực thu ghi nhận qua cổng thanh toán (VND) |
| `currency` | `VARCHAR(3)` | NO | `'VND'` | | Tiền tệ giao dịch |
| `status` | `VARCHAR(30)` | NO | `NULL` | `CHECK (status IN ('PENDING','SUCCESS','FAILED','REFUNDED'))` | Trạng thái giao dịch qua cổng |
| `gateway_pay_date` | `VARCHAR(20)` | YES | `NULL` | | Chuỗi thời gian giao dịch do cổng cung cấp |
| `bank_code` | `VARCHAR(20)` | YES | `NULL` | | Mã ngân hàng phát hành thẻ/tài khoản khách thanh toán |
| `signature_verified` | `BOOLEAN` | NO | `FALSE` | | Trạng thái chữ ký HMAC đã được máy chủ đối soát hợp lệ |
| `verification_source` | `VARCHAR(64)` | NO | `'AUTHENTICATED_GATEWAY_WEBHOOK'` | | Nguồn chứng minh đối soát (Webhook / QueryDR) |
| `raw_payload` | `JSONB` | YES | `NULL` | | Toàn bộ dữ liệu thô gửi qua Webhook phục vụ điều tra |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm ghi nhận giao dịch |

---

### 4.4. Bảng `escrow_accounts` (Sổ cái ký quỹ sự kiện)
Lưu trữ và bảo vệ dòng tiền bán vé của từng sự kiện trước khi được duyệt giải ngân.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `event_id` | `BIGINT` | NO | `NULL` | `PRIMARY KEY, FK -> events(id) ON DELETE CASCADE` | Mã sự kiện (Mỗi sự kiện có đúng 1 tài khoản ký quỹ) |
| `gross_revenue` | `NUMERIC(15,2)`| NO | `0.00` | `CHECK (gross_revenue >= 0.00)` | Tổng doanh thu tiền bán vé lũy kế (VND) |
| `refunded_amount` | `NUMERIC(15,2)`| NO | `0.00` | `CHECK (refunded_amount >= 0.00)` | Tổng số tiền đã hoàn trả cho khán giả lũy kế |
| `current_balance` | `NUMERIC(15,2)`| NO | `0.00` | `CHECK (current_balance >= 0.00)` | Số dư tiền ký quỹ hiện đang được sàn nắm giữ |
| `commission_held` | `NUMERIC(15,2)`| NO | `0.00` | `CHECK (commission_held >= 0.00)` | Hoa hồng nền tảng tạm trích giữ |
| `payout_status` | `VARCHAR(20)` | NO | `'HOLDING'` | `CHECK (payout_status IN ('HOLDING','REQUESTED','APPROVED','RELEASED','DISPUTED','DEFICIT_RECOVERY'))` | Trạng thái giải ngân số dư cho Ban tổ chức |
| `deficit_amount` | `NUMERIC(15,2)`| NO | `0.00` | `CHECK (deficit_amount >= 0.00)` | Số tiền thiếu hụt nợ khi hoàn tiền sau giải ngân |
| `deficit_occurred_at` | `TIMESTAMPTZ`| YES | `NULL` | | Thời điểm bắt đầu phát sinh tình trạng thiếu hụt nợ |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật số dư gần nhất |

---

### 4.5. Bảng `escrow_deficit_ledger` (Sổ cái ghi nợ thâm hụt tài chính)
Lưu lại từng giao dịch hoàn tiền phát sinh khi số dư ký quỹ không đủ, chuyển nghĩa vụ nợ sang Ban tổ chức.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính dòng ghi nợ |
| `event_id` | `BIGINT` | NO | `NULL` | `FK -> events(id) ON DELETE CASCADE` | Sự kiện phát sinh nợ thâm hụt |
| `order_id` | `BIGINT` | YES | `NULL` | `FK -> orders(id) ON DELETE SET NULL` | Đơn hàng được hoàn tiền tạo ra khoản nợ |
| `refund_request_id` | `BIGINT` | YES | `NULL` | | Mã yêu cầu hoàn tiền tương ứng trong outbox |
| `refund_amount` | `NUMERIC(15,2)`| NO | `NULL` | | Số tiền hoàn trả cho khách hàng |
| `balance_before` | `NUMERIC(15,2)`| NO | `NULL` | | Số dư ký quỹ trước khi hoàn tiền |
| `balance_after` | `NUMERIC(15,2)`| NO | `0.00` | | Số dư ký quỹ sau khi hoàn tiền (đưa về 0) |
| `shortage_amount` | `NUMERIC(15,2)`| NO | `NULL` | `CHECK (shortage_amount > 0.00)` | Số tiền thiếu hụt thực tế ghi nhận thành nợ phải thu |
| `reason` | `TEXT` | YES | `NULL` | | Lý do phát sinh khoản hoàn tiền thâm hụt |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm lập bút toán ghi nợ |

---

### 4.6. Bảng `refund_requests` (Hộp thư đi Outbox hoàn tiền bền vững)
Điều phối tiến trình giao tiếp bất đồng bộ với cổng thanh toán để thực hiện lệnh hoàn tiền.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính của yêu cầu hoàn tiền |
| `order_id` | `BIGINT` | NO | `NULL` | `FK -> orders(id) ON DELETE CASCADE` | Đơn hàng cần hoàn trả tiền |
| `idempotency_key` | `VARCHAR(120)`| NO | `NULL` | `UNIQUE` | Khóa bất biến chống gửi lệnh hoàn tiền trùng |
| `provider` | `VARCHAR(50)` | NO | `'VNPAY'` | | Cổng thanh toán thực hiện hoàn tiền |
| `amount` | `NUMERIC(15,2)`| NO | `NULL` | `CHECK (amount > 0.00)` | Số tiền thực hiện hoàn trả (VND) |
| `status` | `VARCHAR(30)` | NO | `'PROCESSING'` | `CHECK (status IN ('PROCESSING','PENDING_RECONCILIATION','REFUND_REQUIRED','SUCCEEDED','FAILED','REJECTED'))` | Trạng thái outbox điều phối hoàn tiền |
| `provider_request_id` | `VARCHAR(120)`| YES | `NULL` | | Mã gửi sang cổng thanh toán |
| `provider_response_id`| `VARCHAR(120)`| YES | `NULL` | | Mã phản hồi từ cổng thanh toán |
| `provider_response_code`| `VARCHAR(30)`| YES | `NULL` | | Mã kết quả từ cổng (ví dụ: `00` là thành công) |
| `reason` | `TEXT` | YES | `NULL` | | Lý do khách hàng hoặc sàn khởi tạo hoàn tiền |
| `worker_lease_id` | `VARCHAR(100)`| YES | `NULL` | | Khóa điều phối tránh 2 worker cùng xử lý 1 yêu cầu |
| `lease_expires_at` | `TIMESTAMPTZ`| YES | `NULL` | | Thời hạn khóa lease của worker |
| `verified_by_querydr` | `BOOLEAN` | YES | `FALSE` | | Đã được đối soát 2 chiều qua truy vấn QueryDR |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm lập lệnh hoàn tiền |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật trạng thái outbox |

---

## 5. PHÂN HỆ VÉ ĐIỆN TỬ, ĐIỂM DANH & SOÁT VÉ (ATTENDEES & GATES)

### 5.1. Bảng `attendees` (Vé điện tử & Người tham dự)
Đại diện cho từng vé xem biểu diễn cá nhân, chứa mã vạch QR vector SVG và lịch sử soát vé.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính định danh vé điện tử |
| `short_id` | `VARCHAR(32)` | NO | `NULL` | `UNIQUE` | Mã vé công khai ngắn hiển thị trên thẻ vé |
| `public_id` | `VARCHAR(64)` | NO | `NULL` | `UNIQUE` | Mã bí mật tra cứu vé điện tử trực tuyến |
| `order_id` | `BIGINT` | NO | `NULL` | `FK -> orders(id) ON DELETE CASCADE` | Đơn hàng phát hành vé này |
| `ticket_tier_id` | `BIGINT` | NO | `NULL` | `FK -> ticket_tiers(id) ON DELETE RESTRICT` | Hạng vé của người tham dự |
| `event_id` | `BIGINT` | NO | `NULL` | `FK -> events(id) ON DELETE CASCADE` | Sự kiện diễn ra (Denormalized phục vụ quét nhanh) |
| `first_name` | `VARCHAR(100)` | NO | `''` | | Tên người cầm vé tham dự |
| `last_name` | `VARCHAR(100)` | NO | `''` | | Họ người cầm vé tham dự |
| `email` | `VARCHAR(255)` | NO | `NULL` | | Email nhận thông báo nhắc giờ của người cầm vé |
| `status` | `VARCHAR(20)` | NO | `'ACTIVE'` | `CHECK (status IN ('ACTIVE','CHECKED_IN','CANCELLED','AWAITING_PAYMENT'))` | Trạng thái hiệu lực của vé |
| `barcode` | `VARCHAR(100)` | YES | `NULL` | `UNIQUE WHERE NOT NULL` | Chuỗi mã vạch duy nhất tạo nên vector QR Code |
| `checked_in_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm khách được quét mã vào cổng |
| `checked_in_by` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Nhân viên soát vé đã thực hiện quét mã |
| `is_transferred` | `BOOLEAN` | YES | `FALSE` | | Cờ đánh dấu vé này đã được chuyển nhượng cho người khác |
| `transferred_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm thực hiện chuyển nhượng vé |
| `previous_barcode` | `VARCHAR(100)`| YES | `NULL` | | Mã barcode cũ bị vô hiệu hóa sau khi chuyển nhượng |
| `transfer_to_email`| `VARCHAR(255)`| YES | `NULL` | | Email của người mới được chuyển nhượng vé |
| `barcode_history` | `JSONB` | YES | `'[]'::jsonb` | | Mảng lưu toàn bộ lịch sử các mã barcode đã từng cấp |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm phát hành vé |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật vé gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm xóa mềm |

---

## 6. PHÂN HỆ KIỂM TOÁN, AN TOÀN & BẢO MẬT (AUDIT & COMPLIANCE)

### 6.1. Bảng `audit_logs` (Nhật ký kiểm toán hệ thống bất biến - Enterprise Standard)
Lưu lại toàn bộ lịch sử can thiệp của Quản trị viên, Ban tổ chức và hệ thống tự động đối với các thực thể nhạy cảm.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính của dòng nhật ký kiểm toán |
| `actor_id` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Mã tài khoản người thực hiện hành động |
| `actor_email` | `VARCHAR(255)` | YES | `NULL` | | Email người thực hiện tại thời điểm hành động |
| `actor_role` | `VARCHAR(50)` | YES | `NULL` | | Vai trò RBAC của người thực hiện (`ADMIN`, `ORGANIZER`) |
| `action` | `VARCHAR(100)` | NO | `NULL` | | Tên hành động nghiệp vụ (ví dụ: `USER_SUSPENDED`, `MASS_REFUND`) |
| `target_type` | `VARCHAR(50)` | NO | `NULL` | | Loại đối tượng bị tác động (`USER`, `EVENT`, `ORDER`, `REPORT`) |
| `target_id` | `VARCHAR(100)` | NO | `NULL` | | Định danh của đối tượng bị tác động |
| `old_values` | `JSONB` | YES | `NULL` | | Bản sao trạng thái dữ liệu trước khi thay đổi |
| `new_values` | `JSONB` | YES | `NULL` | | Bản sao trạng thái dữ liệu sau khi thay đổi |
| `ip_address` | `VARCHAR(45)` | YES | `NULL` | | Địa chỉ IPv4/IPv6 của máy khách gọi thao tác |
| `user_agent` | `TEXT` | YES | `NULL` | | Chuỗi User-Agent của thiết bị / trình duyệt |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Mốc thời gian ghi nhận bất biến |

---

### 6.2. Bảng `reports` (Báo cáo vi phạm & khiếu nại nội dung)
Quản lý các khiếu nại của người dùng và Ban tổ chức, phục vụ kiểm duyệt sàn.

| Cột (Column) | Kiểu Dữ Liệu | Nullable | Giá Trị Mặc Định | Ràng Buộc / Khóa | Mô Tả Nghiệp Vụ |
|:---|:---|:---:|:---|:---|:---|
| `id` | `BIGSERIAL` | NO | `nextval(...)` | `PRIMARY KEY` | Khóa chính khiếu nại (khắc phục `integer` thành `bigint`) |
| `reporter_id` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Người gửi khiếu nại |
| `reporter_name` | `VARCHAR(255)` | YES | `NULL` | | Tên người gửi tại thời điểm báo cáo |
| `reporter_email` | `VARCHAR(255)` | YES | `NULL` | | Email liên hệ của người khiếu nại |
| `reporter_role` | `VARCHAR(50)` | YES | `'ATTENDEE'` | | Vai trò của người báo cáo |
| `target_type` | `VARCHAR(50)` | NO | `NULL` | `CHECK (target_type IN ('EVENT','ATTENDEE','USER','SYSTEM'))` | Loại mục tiêu bị phản ánh |
| `target_id` | `VARCHAR(100)` | YES | `NULL` | | Định danh của mục tiêu |
| `target_title` | `VARCHAR(255)` | YES | `NULL` | | Tiêu đề hoặc tên mục tiêu |
| `reason` | `VARCHAR(100)` | NO | `NULL` | `CHECK (reason IN ('FRAUD','INAPPROPRIATE','MISLEADING','COPYRIGHT','POLICY_VIOLATION','TECHNICAL','OTHER'))` | Lý do khiếu nại |
| `description` | `TEXT` | NO | `NULL` | | Nội dung chi tiết phản ánh |
| `status` | `VARCHAR(50)` | NO | `'PENDING'` | `CHECK (status IN ('PENDING','INVESTIGATING','RESOLVED','DISMISSED'))` | Trạng thái xử lý của Ban quản trị sàn |
| `admin_notes` | `TEXT` | YES | `NULL` | | Ghi chú điều tra của Quản trị viên sàn |
| `resolved_by` | `BIGINT` | YES | `NULL` | `FK -> users(id) ON DELETE SET NULL` | Quản trị viên đã đóng / giải quyết khiếu nại |
| `resolved_at` | `TIMESTAMPTZ` | YES | `NULL` | | Thời điểm hoàn tất giải quyết |
| `created_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm gửi khiếu nại |
| `updated_at` | `TIMESTAMPTZ` | NO | `CURRENT_TIMESTAMP` | | Thời điểm cập nhật biên bản xử lý |
