# 00. KIỂM TOÁN VÀ ĐÁNH GIÁ CƠ SỞ DỮ LIỆU HIỆN TẠI (CURRENT DATABASE AUDIT)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (Supabase Cloud with PgBouncer Transaction Pooler)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. TỔNG QUAN HIỆN TRẠNG CƠ SỞ DỮ LIỆU

Hệ thống cơ sở dữ liệu của TicketFlow hiện tại đã trải qua 21 migration liên tiếp (từ `001_initial_schema.sql` đến `021_sync_schema_with_codebase.sql`). Dữ liệu thực tế đang vận hành trên PostgreSQL public schema gồm **23 bảng cơ sở** (base tables) và **1 view tương thích ngược** (`tickets`).

### Bảng Tổng Hợp Bảng và Dữ Liệu Hiện Tại

| STT | Tên Bảng / View | Số Dòng (Rows) | Loại Đối Tượng | Vai Trò Nghiệp Vụ Chính |
|:---:|:---|:---:|:---:|:---|
| 1 | `accounts` | 3 | Table | Quản lý tổ chức / người thuê (Tenant boundary) |
| 2 | `account_users` | 56 | Table | Pivot liên kết User và Account kèm phân quyền RBAC |
| 3 | `users` | 56 | Table | Tài khoản người dùng toàn hệ thống (Auth, Profile, Role) |
| 4 | `organizers` | 2 | Table | Hồ sơ công khai của Ban tổ chức sự kiện |
| 5 | `events` | 54 | Table | Thực thể sự kiện (Showcase, Schedule, Trạng thái) |
| 6 | `event_settings` | 54 | Table | Cấu hình thanh toán, checkout, tin nhắn của sự kiện (1:1) |
| 7 | `ticket_tiers` | 132 | Table | Các hạng vé, mức giá, kho vé ban đầu và tồn kho khả dụng |
| 8 | `tickets` | 132 | View | View tương thích ngược ánh xạ `SELECT * FROM ticket_tiers` |
| 9 | `promo_codes` | 55 | Table | Mã giảm giá (% hoặc số tiền cố định) và hạn mức dùng |
| 10 | `orders` | 85 | Table | Đơn hàng, đặt vé giữ chỗ 15 phút, trạng thái thanh toán |
| 11 | `order_items` | 85 | Table | Chi tiết các hạng vé và số lượng trong từng đơn hàng |
| 12 | `attendees` | 170 | Table | Vé điện tử cá nhân, mã QR barcode, check-in & chuyển nhượng |
| 13 | `escrow_accounts` | 54 | Table | Sổ cái ký quỹ theo dõi doanh thu gộp, hoàn tiền và hoa hồng |
| 14 | `escrow_deficit_ledger` | 37 | Table | Sổ cái ghi nhận nợ thâm hụt khi hoàn tiền sau khi giải ngân |
| 15 | `refund_requests` | 0 | Table | Hộp thư đi (Outbox) xử lý hoàn tiền bền vững qua cổng thanh toán |
| 16 | `reports` | 0 | Table | Khiếu nại và báo cáo vi phạm nội dung / sự kiện / người dùng |
| 17 | `news_posts` | 0 | Table | Bài đăng bảng tin và thông báo từ Ban tổ chức |
| 18 | `announcements` | 2 | Table | Thông báo quảng bá diện rộng từ Quản trị viên sàn |
| 19 | `notifications` | 4 | Table | Hộp thư thông báo cá nhân (RESTOCK, vé nhả lại, v.v.) |
| 20 | `seat_reservations` | 6 | Table | Khóa ghế tạm thời khi chọn chỗ cụ thể |
| 21 | `event_media_assets` | 0 | Table | Siêu dữ liệu tệp tin đa phương tiện trên Supabase Storage |
| 22 | `event_favorites` | 0 | Table | Danh sách sự kiện yêu thích của người dùng |
| 23 | `payouts` | 0 | Table | Bảng yêu cầu giải ngân kế thừa (legacy payouts) |
| 24 | `migrations` | 23 | Table | Lịch sử thực thi migration của hệ thống |

---

## 2. PHÂN TÍCH TOÀN DIỆN CÁC KHIẾM KHUYẾT & VẤN ĐỀ CỦA CSDL HIỆN TẠI

Trải qua quá trình audit chuyên sâu toàn bộ DDL, DML, Indexes, Foreign Keys và đối chiếu với nghiệp vụ thực tế trong backend services (`*.service.js`) cùng frontend application, chúng tôi phát hiện 10 nhóm vấn đề kỹ thuật nghiêm trọng cần được tái thiết kế và tái cấu trúc:

### 2.1. Lệch Chuẩn Kiểu Dữ Liệu Khóa Ngoại (Foreign Key Type Mismatch)
* **Vấn đề:** 
  - Trong bảng `reports`: Cột `id` là `SERIAL` (`integer 32-bit`), `reporter_id` là `integer(32,0)`, `resolved_by` là `integer(32,0)`. Tuy nhiên, bảng tham chiếu `users.id` lại là `BIGSERIAL` (`bigint 64-bit`).
  - Trong bảng `event_media_assets`: Cột `id`, `account_id`, `event_id` đều là `integer(32,0)`, trong khi `accounts.id` và `events.id` đều là `bigint(64,0)`.
* **Rủi ro:** Khi số lượng người dùng hoặc sự kiện vượt ngưỡng $2^{31}-1$ (2.14 tỷ bản ghi), câu lệnh INSERT/JOIN sẽ bị tràn số (overflow) và thất bại, đồng thời phát sinh chi phí implicit type casting trên mọi câu lệnh truy vấn JOIN.

### 2.2. Xung Đột Tiền Tệ Mặc Định (Currency Inconsistency)
* **Vấn đề:**
  - Hệ thống TicketFlow đã chuẩn hóa vận hành 100% bằng Đồng Việt Nam (`VND`) theo SPEC v3.3.0.
  - Tuy nhiên, trong migration `001_initial_schema.sql`, default của `organizers.currency` vẫn là `'USD'`.
  - Bảng `events.currency` default là `'USD'`, trong khi `orders.currency` default là `'VND'` và `accounts.currency_code` default là `'VND'`.
* **Rủi ro:** Nếu một sự kiện mới tạo không truyền rõ `currency`, CSDL sẽ gán `'USD'`, dẫn tới tính sai số tiền khi thanh toán qua cổng VNPay/MoMo (vốn chỉ nhận đơn vị VND).

### 2.3. Thiếu Bảng Nhật Ký Kiểm Toán Hệ Thống (Missing Audit Logs Table)
* **Vấn đề:** 
  - Các hành động quản trị tối quan trọng như: đình chỉ tài khoản (`is_suspended`), nâng/hạ quyền người dùng (`role`), hủy sự kiện khẩn cấp (`CANCELLED`), kích hoạt hoàn tiền hàng loạt (`massRefundEvent`), giải quyết báo cáo vi phạm (`reports.status = 'RESOLVED'`), và can thiệp số dư ký quỹ (`escrow_accounts`) hiện chỉ được log qua console hoặc ghi chép dưới dạng chuỗi ghi chú thô sơ trong cột `settlement_audit_note`.
  - Hoàn toàn chưa có bảng chuẩn hóa `audit_logs` để lưu vết người thực hiện (`actor_id`), hành động (`action`), đối tượng chịu tác động (`target_type`, `target_id`), giá trị trước/sau (`old_values`, `new_values`), địa chỉ IP và dấu vết thời gian bất biến.
* **Rủi ro:** Không thể truy vết trách nhiệm pháp lý khi xảy ra sự cố tài chính, xâm nhập dữ liệu hoặc thao túng doanh thu.

### 2.4. Bảng `orders` Quá Tải Trách Nhiệm (God Table Violation - 1NF/2NF/3NF Degradation)
* **Vấn đề:** Bảng `orders` hiện chứa tới 40 cột, gộp chung tất cả các miền nghiệp vụ:
  1. Thông tin giỏ hàng & đặt chỗ: `subtotal`, `reserved_until`, `promo_code_id`.
  2. Thông tin khách mua: `first_name`, `last_name`, `email`, `session_secret_hash`.
  3. Thông tin thanh toán: `payment_status`, `payment_gateway`, `payment_transaction_id`, `provider_txn_ref`.
  4. Thông tin đặc thù cổng VNPay: `vnp_pay_date`, `vnp_bank_code`, `provider_ref_verified`, `verification_source`.
  5. Thông tin hoàn tiền: `refund_status`, `refund_idempotency_key`, `refund_gateway_ref`.
* **Rủi ro:** 
  - Vi phạm nguyên tắc phân tách trách nhiệm (Single Responsibility).
  - Không hỗ trợ trường hợp một đơn hàng thanh toán nhiều lần (ví dụ: lần đầu thất bại, lần hai thành công) hoặc hoàn tiền nhiều đợt (partial refunds).
  - Cần tách biệt rõ ràng bảng `payment_transactions` để lưu trữ lịch sử giao dịch cổng thanh toán một cách chuẩn hóa 3NF, trong khi vẫn duy trì trường truy xuất nhanh trên `orders`.

### 2.5. Trùng Lặp Kiểm Tra Khóa Ràng Buộc (Duplicate Constraint Overhead)
* **Vấn đề:** 
  - Bảng `ticket_tiers` tồn tại song song 2 check constraints kiểm tra cùng một điều kiện:
    1. `check_ticket_tiers_remaining_non_negative: (remaining_quantity >= 0)`
    2. `chk_ticket_tiers_remaining_quantity: ((remaining_quantity >= 0) AND (remaining_quantity <= initial_quantity))`
  - Bảng `escrow_accounts` tồn tại song song:
    1. `check_escrow_current_balance_non_negative: (current_balance >= (0)::numeric)`
    2. `chk_escrow_current_balance: (current_balance >= 0.00)`
* **Rủi ro:** PostgreSQL phải thực hiện kiểm tra 2 lần cho cùng một điều kiện trên mỗi lượt UPDATE/INSERT, làm giảm thông lượng (throughput) trong các đợt mở bán vé cao điểm (flash sales).

### 2.6. Khuyết Ràng Buộc Miền Giá Trị (Missing Check Constraints on State Columns)
* **Vấn đề:** 
  - Bảng `orders`: Cột `status`, `payment_status`, `payment_gateway` chỉ là `VARCHAR` mà không có check constraint ở cấp độ CSDL.
  - Bảng `events`: Cột `status`, `type`, `category` chưa có check constraint ràng buộc danh mục hợp lệ.
  - Bảng `attendees`: Cột `status` chưa có check constraint ràng buộc tập giá trị (`ACTIVE`, `CHECKED_IN`, `CANCELLED`, `AWAITING_PAYMENT`).
* **Rủi ro:** Ứng dụng hoặc các câu lệnh SQL bảo trì thủ công có thể chèn các chuỗi giá trị rác hoặc viết hoa/thường sai lệch (ví dụ: `paid`, `PAID_SUCCESS`, `Completed`), làm sai lệch logic state machine và các báo cáo phân tích.

### 2.7. Thiếu Chỉ Mục Che Phủ Khóa Ngoại (Foreign Key Covering Indexes Gap)
* **Vấn đề:** 
  - Khóa ngoại `reports.resolved_by -> users(id)` không có chỉ mục che phủ (covering index).
  - Khóa ngoại `seat_reservations.order_id -> orders(id)` không có chỉ mục che phủ.
  - Khóa ngoại `payouts.account_id` và `payouts.event_id` chưa tối ưu.
* **Rủi ro:** Khi cập nhật hoặc xóa một dòng trong bảng `users` hoặc `orders`, PostgreSQL buộc phải quét toàn bộ bảng con (Sequential Scan) để kiểm tra toàn vẹn tham chiếu, gây tắc nghẽn khóa (lock contention).

### 2.8. Tính Nhất Quán Của Dấu Vết Thời Gian & Mặc Định Nullability
* **Vấn đề:**
  - Bảng `escrow_deficit_ledger`: Cột `created_at` có kiểu `TIMESTAMPTZ` nhưng `is_nullable = YES`.
  - Bảng `reports`: Cột `created_at` và `updated_at` có `is_nullable = YES`.
  - Bảng `refund_requests`: Cột `created_at` và `updated_at` có `is_nullable = YES`.
* **Rủi ro:** Cho phép chèn các bản ghi tài chính và báo cáo không có dấu vết thời gian (`NULL`), phá vỡ tính toàn vẹn kiểm toán và các câu lệnh sắp xếp theo thời gian (`ORDER BY created_at DESC`).

### 2.9. Bảng Zombie / Kế Thừa Chưa Dọn Dẹp (`payouts`)
* **Vấn đề:** 
  - Bảng `payouts` là bảng kế thừa ban đầu từ migration 002. Sang migration 003 và 017, toàn bộ quản lý tài chính đã chuyển sang `escrow_accounts` và `escrow_deficit_ledger`.
  - Bảng `payouts` hiện có 0 dòng, không có bất kỳ service nào trong `backend/src/services/*.js` đọc hay ghi vào nó. Tuy nhiên mã `seed.js` vẫn còn lệnh `TRUNCATE TABLE payouts`.
* **Rủi ro:** Gây hiểu lầm cho các kỹ sư mới về mô hình thanh toán, tạo schema clutter không cần thiết. Cần chuẩn hóa rõ vai trò của nó hoặc duy trì schema tối thiểu tương thích cho seed script.

### 2.10. Tồn Tại Redundant FK Paths Trên Bảng `events`
* **Vấn đề:**
  - Bảng `events` hiện có 3 khóa ngoại: `account_id` (trỏ `accounts`), `organizer_id` (trỏ `organizers`), và `user_id` (trỏ `users`).
  - Trong thực tế, `user_id` sở hữu `account_id`, và `organizer_id` thuộc về `account_id`.
* **Đánh giá:** Để đảm bảo tương thích ngược 100% với toàn bộ các câu lệnh SQL hiện tại trong `events.service.js` và test suites (`m1-database.test.js`), các cột này phải được bảo toàn nhưng cần bổ sung ràng buộc kiểm tra toàn vẹn để tránh hiện tượng phân mảnh quan hệ.

---

## 3. KẾT LUẬN & ĐỊNH HƯỚNG TÁI THIẾT KẾ

Cơ sở dữ liệu hiện tại có nền tảng tốt về cơ chế khóa kho vé nguyên tử (`UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1 WHERE remaining_quantity >= $1`) và sổ cái ký quỹ, nhưng còn nhiều bất cập về chuẩn hóa kiểu dữ liệu, thiếu bảng kiểm toán (`audit_logs`), thiếu bảng chi tiết giao dịch cổng thanh toán (`payment_transactions`), trùng lặp ràng buộc kiểm tra, và lỏng lẻo trong ràng buộc trạng thái.

Kế hoạch tái thiết kế sẽ tập trung giải quyết triệt để 10 nhóm vấn đề trên, nâng cấp hệ thống đạt tiêu chuẩn **Production-Ready Enterprise**, tuân thủ 3NF, bảo toàn 100% tính tương thích ngược và dữ liệu hiện có.
