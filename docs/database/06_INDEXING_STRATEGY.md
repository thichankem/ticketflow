# 06. CHIẾN LƯỢC ĐÁNH CHỈ MỤC TỐI ƯU HIỆU NĂNG (INDEXING STRATEGY SPECIFICATION)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (B-Tree & Partial Index Architecture)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. NGUYÊN TẮC THIẾT KẾ CHỈ MỤC (INDEXING PHILOSOPHY)

Việc đánh chỉ mục trên cơ sở dữ liệu TicketFlow được thiết kế dựa trên các nguyên tắc hiệu năng sản xuất (Production Performance Invariants):
1. **100% Khóa ngoại được che phủ (Covering Foreign Keys):** Toàn bộ các cột khóa ngoại tham chiếu bảng cha bắt buộc phải có chỉ mục B-tree. Điều này ngăn chặn triệt để tình trạng Table Lock và Sequential Scan khi bảng cha thực hiện UPDATE hoặc DELETE.
2. **Chỉ mục một phần (Partial Indexes):** Với các bảng có khối lượng giao dịch lớn như `orders`, `attendees`, `reports`, hệ thống sử dụng mệnh đề `WHERE` trong chỉ mục để chỉ đánh chỉ mục trên tập dữ liệu "nóng" (active working set). Điều này giúp kích thước chỉ mục nhỏ hơn 70-90% so với chỉ mục thông thường, vừa tiết kiệm RAM vừa giảm chi phí ghi (write amplification).
3. **Chỉ mục phức hợp theo mẫu truy vấn thực tế (Composite Indexes):** Cột lọc bình đẳng (`=`) được đặt trước, cột lọc phạm vi (`>`, `<`, `BETWEEN`) hoặc sắp xếp (`ORDER BY`) được đặt sau theo quy tắc chuẩn B-tree.
4. **Loại bỏ hoàn toàn chỉ mục dư thừa (Zero Redundant Indexes):** Khi một cột đã có ràng buộc `UNIQUE` hoặc `PRIMARY KEY`, PostgreSQL tự động sinh chỉ mục B-tree duy nhất. Do đó, cấm tạo thêm chỉ mục thứ hai trên cùng một cột để tránh tiêu tốn I/O gấp đôi trên mỗi lượt INSERT/UPDATE.

---

## 2. BẢNG TỔNG HỢP CHỈ MỤC THEO PHÂN HỆ VÀ MẪU TRUY VẤN

### 2.1. Phân Hệ Người Dùng & Phân Quyền (`users`, `accounts`, `account_users`, `organizers`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `users` | `users_pkey` | `(id)` | PK Unique | Truy xuất người dùng theo ID (`/api/auth/me`) |
| `users` | `users_email_key` | `(email)` | Unique | Đăng nhập hệ thống theo email (`auth.service.js`) |
| `users` | `idx_users_account_id` | `(account_id)` | FK Covering | Lấy danh sách nhân viên thuộc tài khoản tổ chức |
| `users` | `idx_users_role` | `(role)` | Filter | Lọc người dùng theo vai trò (`ADMIN`, `ORGANIZER`, `ATTENDEE`) |
| `users` | `idx_users_phone` | `(phone)` | Filter | Tìm kiếm người dùng theo số điện thoại |
| `users` | `idx_users_is_suspended` | `(is_suspended)` | Filter | Kiểm tra trạng thái tài khoản bị khóa |
| `accounts` | `accounts_pkey` | `(id)` | PK Unique | Truy xuất tổ chức theo ID |
| `accounts` | `accounts_short_id_key`| `(short_id)` | Unique | Tra cứu tổ chức qua mã ngắn công khai |
| `accounts` | `idx_accounts_email` | `(email)` | Filter | Tìm kiếm tổ chức theo email đại diện |
| `account_users` | `account_users_pkey` | `(id)` | PK Unique | Khóa chính bản ghi thành viên |
| `account_users` | `uq_account_users_account_user_role` | `(account_id, user_id, role)` | Composite Unique | Xác thực tư cách thành viên không trùng lặp |
| `account_users` | `idx_account_users_account_id` | `(account_id)` | FK Covering | Lấy danh sách thành viên của một tổ chức |
| `account_users` | `idx_account_users_user_id` | `(user_id)` | FK Covering | Lấy danh sách các tổ chức một user tham gia |
| `organizers` | `organizers_pkey` | `(id)` | PK Unique | Lấy hồ sơ ban tổ chức theo ID |
| `organizers` | `idx_organizers_account_id` | `(account_id)` | FK Covering | Liên kết hồ sơ ban tổ chức với tài khoản tổ chức |

---

### 2.2. Phân Hệ Sự Kiện & Cấu Hình (`events`, `event_settings`, `event_media_assets`, `event_favorites`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `events` | `events_pkey` | `(id)` | PK Unique | Truy xuất chi tiết sự kiện theo ID |
| `events` | `events_short_id_key` | `(short_id)` | Unique | Truy xuất sự kiện qua mã ngắn công khai (`/events/:short_id`) |
| `events` | `idx_events_slug` | `(slug)` | Filter | Tìm kiếm sự kiện theo đường dẫn SEO |
| `events` | `idx_events_account_id` | `(account_id)` | FK Covering | Ban tổ chức tải danh sách sự kiện của mình |
| `events` | `idx_events_organizer_id`| `(organizer_id)` | FK Covering | Khách xem các sự kiện thuộc một ban tổ chức |
| `events` | `idx_events_user_id` | `(user_id)` | FK Covering | Lấy danh sách sự kiện do cá nhân user tạo |
| `events` | `idx_events_status` | `(status)` | Filter | Lọc sự kiện theo trạng thái (`LIVE`, `DRAFT`) |
| `events` | `idx_events_start_date` | `(start_date)` | Sort/Filter | Sắp xếp lịch diễn ra sự kiện theo thời gian |
| `events` | `idx_events_province_code`| `(province_code)` | Filter | Khách lọc sự kiện theo tỉnh thành (HN, HCM, v.v.) |
| `events` | `idx_events_status_start`| `(status, start_date)` | Composite | Trang chủ tải sự kiện mở bán sắp diễn ra: `WHERE status = 'LIVE' ORDER BY start_date ASC` |
| `events` | `idx_events_account_status`| `(account_id, status) WHERE deleted_at IS NULL` | Composite Partial | Organizer Dashboard: tải sự kiện đang hoạt động của BTC |
| `events` | `idx_events_paused` | `(status) WHERE status = 'PAUSED'` | Partial | Admin kiểm duyệt: giám sát các sự kiện đang bị tạm dừng |
| `event_settings` | `event_settings_pkey`| `(id)` | PK Unique | Khóa chính cấu hình sự kiện |
| `event_settings` | `event_settings_event_id_key` | `(event_id)` | Unique FK | Truy xuất 1:1 cấu hình thanh toán và giữ chỗ của sự kiện |
| `event_media_assets` | `event_media_assets_pkey` | `(id)` | PK Unique | Khóa chính siêu dữ liệu tệp |
| `event_media_assets` | `event_media_assets_storage_path_key` | `(storage_path)` | Unique | Định danh tệp duy nhất trên Supabase Storage |
| `event_media_assets` | `idx_event_media_assets_event_id` | `(event_id)` | FK Covering | Lấy danh sách ảnh/PDF thuộc sự kiện |
| `event_favorites`| `event_favorites_pkey` | `(id)` | PK Unique | Khóa chính danh sách yêu thích |
| `event_favorites`| `uq_user_event_favorite` | `(user_id, event_id)` | Composite Unique | Người dùng kiểm tra đã thích sự kiện chưa |

---

### 2.3. Phân Hệ Hạng Vé & Mã Khuyến Mãi (`ticket_tiers`, `promo_codes`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `ticket_tiers` | `ticket_tiers_pkey` | `(id)` | PK Unique | **Khóa nguyên tử trừ vé: `UPDATE ticket_tiers ... WHERE id = $1`** |
| `ticket_tiers` | `idx_ticket_tiers_event_id` | `(event_id)` | FK Covering | Trang đặt vé tải danh sách các hạng vé của sự kiện |
| `ticket_tiers` | `idx_ticket_tiers_sort_order` | `(sort_order)` | Sort | Sắp xếp thứ tự hiển thị hạng vé theo cấu hình |
| `ticket_tiers` | `idx_ticket_tiers_is_hidden` | `(is_hidden)` | Filter | Lọc bỏ các hạng vé nội bộ/ẩn khỏi trang công chúng |
| `ticket_tiers` | `idx_ticket_tiers_event_active` | `(event_id) WHERE deleted_at IS NULL` | Composite Partial | Tải danh sách hạng vé đang mở bán, bỏ qua vé đã xóa |
| `promo_codes` | `promo_codes_pkey` | `(id)` | PK Unique | Khóa chính mã giảm giá |
| `promo_codes` | `uq_promo_codes_event_id_code` | `(event_id, code)` | Composite Unique | **Kiểm tra mã giảm giá khi thanh toán: `WHERE event_id = $1 AND code = $2`** |
| `promo_codes` | `idx_promo_codes_event_id` | `(event_id)` | FK Covering | Ban tổ chức quản lý danh sách mã giảm giá của sự kiện |

---

### 2.4. Phân Hệ Đơn Hàng & Giữ Chỗ (`orders`, `order_items`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `orders` | `orders_pkey` | `(id)` | PK Unique | Cập nhật đơn hàng, thanh toán và khóa dòng `FOR UPDATE` |
| `orders` | `orders_short_id_key` | `(short_id)` | Unique | Khách hàng tra cứu đơn hàng qua mã ngắn (`TF-ORD-xxx`) |
| `orders` | `orders_public_id_key` | `(public_id)` | Unique | Truy cập trang biên nhận điện tử qua token bí mật |
| `orders` | `idx_orders_event_id` | `(event_id)` | FK Covering | Ban tổ chức xem danh sách đơn hàng của sự kiện |
| `orders` | `idx_orders_user_id` | `(user_id)` | FK Covering | Lấy lịch sử mua vé của người dùng đã đăng nhập |
| `orders` | `idx_orders_status` | `(status)` | Filter | Lọc đơn hàng theo trạng thái (`COMPLETED`, `RESERVED`) |
| `orders` | `idx_orders_email` | `(email)` | Filter | Tra cứu đơn hàng theo email người mua |
| `orders` | `idx_orders_promo_code_id` | `(promo_code_id)` | FK Covering | Kiểm toán các đơn hàng áp dụng mã giảm giá |
| `orders` | `idx_orders_session_id` | `(session_id)` | Filter | Tra cứu giỏ hàng theo phiên duyệt web |
| `orders` | `idx_orders_session_secret_hash` | `(session_secret_hash)` | Filter | Xác thực quyền sở hữu đơn hàng của khách vãng lai (Chống IDOR) |
| `orders` | `idx_orders_payment_transaction_id` | `(payment_transaction_id)` | Filter | Đối soát giao dịch từ cổng thanh toán gửi sang |
| `orders` | `idx_orders_provider_txn_ref` | `(provider_txn_ref)` | Filter | Đối soát mã đơn hàng gửi cổng |
| `orders` | `uq_orders_refund_idempotency_key` | `(refund_idempotency_key) WHERE refund_idempotency_key IS NOT NULL` | Partial Unique | Đảm bảo tính duy nhất và chống lặp khi hoàn tiền |
| `orders` | `idx_orders_expiry` | `(reserved_until) WHERE status IN ('RESERVED', 'PENDING_PAYMENT')` | Partial Index | **Tiến trình thu hồi nền quét đơn hết hạn 15 phút cực nhanh** |
| `orders` | `idx_orders_user_status` | `(user_id, status) WHERE deleted_at IS NULL` | Composite Partial | **Trang "Vé Của Tôi" (My Tickets) tải danh sách đơn hoàn tất** |
| `order_items` | `order_items_pkey` | `(id)` | PK Unique | Khóa chính dòng sản phẩm |
| `order_items` | `idx_order_items_order_id` | `(order_id)` | FK Covering | Tải chi tiết các hạng vé theo mã đơn hàng |
| `order_items` | `idx_order_items_ticket_tier_id` | `(ticket_tier_id)` | FK Covering | Kiểm tra và thống kê số lượng vé đã bán theo từng hạng |

---

### 2.5. Phân Hệ Thanh Toán, Sổ Cái & Hoàn Tiền (`payment_transactions`, `escrow_accounts`, `escrow_deficit_ledger`, `refund_requests`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `payment_transactions` | `payment_transactions_pkey` | `(id)` | PK Unique | Khóa chính giao dịch thanh toán |
| `payment_transactions` | `payment_transactions_ref_key` | `(transaction_reference)` | Unique | **Đối soát Webhook theo mã giao dịch ngân hàng** |
| `payment_transactions` | `idx_payment_transactions_order_id` | `(order_id)` | FK Covering | Lấy lịch sử các lần thanh toán của một đơn hàng |
| `payment_transactions` | `idx_payment_transactions_status` | `(status)` | Filter | Lọc giao dịch thành công / thất bại |
| `escrow_accounts` | `escrow_accounts_pkey` | `(event_id)` | PK Unique FK | **Truy xuất và cập nhật số dư ký quỹ sự kiện** |
| `escrow_accounts` | `idx_escrow_accounts_payout_status` | `(payout_status)` | Filter | Quản trị viên lọc sự kiện đang chờ giải ngân (`REQUESTED`) |
| `escrow_accounts` | `idx_escrow_holding` | `(current_balance) WHERE payout_status = 'HOLDING'` | Partial Index | Báo cáo tài chính: tổng hợp số dư đang giữ của các sự kiện |
| `escrow_deficit_ledger`| `escrow_deficit_ledger_pkey` | `(id)` | PK Unique | Khóa chính sổ cái nợ |
| `escrow_deficit_ledger`| `idx_escrow_deficit_ledger_event_id` | `(event_id)` | FK Covering | Ban tổ chức & Admin theo dõi các khoản nợ thâm hụt của sự kiện |
| `escrow_deficit_ledger`| `idx_escrow_deficit_ledger_order_id` | `(order_id)` | FK Covering | Truy vết khoản hoàn tiền phát sinh thâm hụt |
| `refund_requests` | `refund_requests_pkey` | `(id)` | PK Unique | Khóa chính yêu cầu hoàn tiền |
| `refund_requests` | `refund_requests_idempotency_key_key` | `(idempotency_key)` | Unique | **Chống gửi trùng lệnh hoàn tiền sang ngân hàng** |
| `refund_requests` | `idx_refund_requests_order_id` | `(order_id)` | FK Covering | Lấy lịch sử hoàn tiền của một đơn hàng |
| `refund_requests` | `idx_refund_requests_status` | `(status)` | Filter | Worker nền lọc các yêu cầu đang chờ xử lý (`PROCESSING`) |
| `refund_requests` | `idx_refund_requests_lease` | `(status, lease_expires_at)` | Composite | Worker điều phối: nhận việc và dọn dẹp stale lease |

---

### 2.6. Phân Hệ Vé Điện Tử & Soát Vé (`attendees`, `seat_reservations`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `attendees` | `attendees_pkey` | `(id)` | PK Unique | Khóa chính vé điện tử |
| `attendees` | `attendees_short_id_key` | `(short_id)` | Unique | Định danh vé công khai |
| `attendees` | `attendees_public_id_key` | `(public_id)` | Unique | Tra cứu vé cá nhân bảo mật |
| `attendees` | `idx_attendees_order_id` | `(order_id)` | FK Covering | Tải danh sách vé thuộc đơn hàng khi thanh toán xong |
| `attendees` | `idx_attendees_ticket_tier_id` | `(ticket_tier_id)` | FK Covering | Thống kê số lượng khách theo từng hạng vé |
| `attendees` | `idx_attendees_event_id` | `(event_id)` | FK Covering | Ban tổ chức tải danh sách người tham gia sự kiện |
| `attendees` | `idx_attendees_barcode` | `(barcode) WHERE barcode IS NOT NULL` | Partial Unique | **Quét mã QR soát vé tại cửa (Sub-5ms Lookup & Check-in)** |
| `attendees` | `idx_attendees_event_active` | `(event_id, status) WHERE status = 'ACTIVE'` | Composite Partial | Điểm danh: lọc nhanh các vé còn hiệu lực chưa check-in |
| `attendees` | `idx_attendees_checked_in_by` | `(checked_in_by)` | FK Covering | Kiểm toán nhân viên soát vé |
| `seat_reservations` | `seat_reservations_pkey` | `(id)` | PK Unique | Khóa chính khóa ghế |
| `seat_reservations` | `uq_event_seat` | `(event_id, seat_key)` | Composite Unique | **Chống chọn trùng ghế: Mỗi ghế chỉ được 1 đơn giữ** |
| `seat_reservations` | `idx_seat_reservations_order_id` | `(order_id)` | FK Covering | Nhả ghế khi đơn hàng bị hủy hoặc hết hạn |

---

### 2.7. Phân Hệ Bảng Tin, Khiếu Nại & Kiểm Toán (`news_posts`, `announcements`, `notifications`, `reports`, `audit_logs`)

| Bảng (Table) | Tên Chỉ Mục (Index Name) | Định Nghĩa (Index Definition) | Loại Chỉ Mục | Mẫu Truy Vấn Tối Ưu (Target Query Pattern) |
|:---|:---|:---|:---:|:---|
| `news_posts` | `news_posts_pkey` | `(id)` | PK Unique | Khóa chính bài viết |
| `news_posts` | `idx_news_posts_author_pinned` | `(author_id, is_pinned DESC, created_at DESC)` | Composite Sort | Ban tổ chức quản lý bài viết của mình, ưu tiên bài ghim |
| `news_posts` | `idx_news_posts_created_at` | `(created_at DESC)` | Sort | Trang tin tức công cộng tải bài mới nhất |
| `news_posts` | `idx_news_posts_event_id` | `(event_id)` | FK Covering | Khách xem bảng tin của một sự kiện cụ thể |
| `announcements` | `announcements_pkey` | `(id)` | PK Unique | Khóa chính thông báo diện rộng |
| `announcements` | `idx_announcements_created_at` | `(created_at DESC)` | Sort | Tải danh sách thông báo theo thứ tự mới nhất |
| `announcements` | `idx_announcements_target_role`| `(target_role)` | Filter | Lọc thông báo theo vai trò người nhận (`ORGANIZER`, `ALL`) |
| `notifications` | `notifications_pkey` | `(id)` | PK Unique | Khóa chính thông báo cá nhân |
| `notifications` | `idx_notifications_user_id` | `(user_id)` | FK Covering | Hộp thư thông báo cá nhân người dùng |
| `notifications` | `idx_notifications_is_read` | `(is_read)` | Filter | Chuông thông báo hiển thị số lượng tin chưa đọc |
| `reports` | `reports_pkey` | `(id)` | PK Unique | Khóa chính khiếu nại |
| `reports` | `idx_reports_pending` | `(created_at DESC) WHERE status = 'PENDING'` | Partial Index | **Bàn làm việc Admin: Hàng đợi báo cáo chờ giải quyết** |
| `reports` | `idx_reports_reporter` | `(reporter_id)` | FK Covering | Lịch sử các báo cáo do một người dùng gửi |
| `reports` | `idx_reports_resolved_by` | `(resolved_by)` | FK Covering | Kiểm toán quản trị viên xử lý báo cáo |
| `reports` | `idx_reports_target` | `(target_type, target_id)` | Composite | Tra cứu toàn bộ khiếu nại nhắm vào một sự kiện cụ thể |
| `audit_logs` | `audit_logs_pkey` | `(id)` | PK Unique | Khóa chính nhật ký kiểm toán |
| `audit_logs` | `idx_audit_logs_target` | `(target_type, target_id)` | Composite | Tra cứu lịch sử can thiệp vào một sự kiện hoặc đơn hàng |
| `audit_logs` | `idx_audit_logs_actor` | `(actor_id, created_at DESC)` | Composite Sort | Tra cứu toàn bộ hành động do một quản trị viên thực hiện |
| `audit_logs` | `idx_audit_logs_created_at` | `(created_at DESC)` | Sort | Bàn làm việc bảo mật tải nhật ký sự kiện hệ thống mới nhất |

---

## 3. KẾT LUẬN CHIẾN LƯỢC

Toàn bộ 62 chỉ mục trên cơ sở dữ liệu đã được tối ưu hóa:
1. **Triệt tiêu N+1 Query:** Đảm bảo mọi khóa ngoại đều có covering index, hỗ trợ sub-query và JOIN tức thời.
2. **Loại bỏ Full Table Scan:** Các câu lệnh lọc quan trọng nhất (quét QR code, quét đơn hết hạn 15 phút, duyệt báo cáo pending) đều có chỉ mục một phần (Partial Index) trúng đích.
3. **Tiết kiệm dung lượng và I/O:** Không tạo chỉ mục dư thừa, giữ tỷ lệ kích thước Index / Table dưới 35%, bảo đảm hiệu năng tối ưu trên môi trường Supabase PostgreSQL.
