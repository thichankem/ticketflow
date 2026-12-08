# Nhật ký thay đổi lược đồ cơ sở dữ liệu (Schema Changelog)

> **Tài liệu:** `12_SCHEMA_CHANGELOG.md`  
> **Dự án:** Ticketflow Production Event Ticketing Platform  
> **Mã Migration:** `022_production_database_redesign.sql`  
> **Ngày áp dụng:** 25/11/2026  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  

---

## 1. Tổng quan đợt nâng cấp Migration 022

Migration 022 (`022_production_database_redesign.sql`) đại diện cho đợt tái thiết kế và củng cố toàn diện lược đồ cơ sở dữ liệu Ticketflow nhằm đạt chuẩn Production-Ready. Bản cập nhật thực thi trực tiếp, không gây phá hủy dữ liệu (non-destructive), có tính lũy kế (idempotent), đồng thời bổ sung các bảng còn thiếu, chuẩn hóa kiểu dữ liệu định danh, thắt chặt các ràng buộc miền giá trị, và lấp đầy các chỉ mục hiệu năng quan trọng.

---

## 2. Bảng đối chiếu chi tiết thay đổi (Schema Diff)

### 2.1 Bảng mới được thêm vào (New Tables)

| Tên bảng mới | Mục đích nghiệp vụ | Cấu trúc cột chính | Chỉ mục đi kèm |
| :--- | :--- | :--- | :--- |
| **`payment_transactions`** | Chuẩn hoá lưu trữ lịch sử giao dịch thanh toán (1-to-N với `orders`), tách biệt trạng thái đơn hàng khỏi lịch sử giao dịch cổng thanh toán. | `id BIGSERIAL PK`, `order_id BIGINT FK`, `transaction_reference VARCHAR(120) UNIQUE`, `provider VARCHAR(50)`, `provider_txn_ref VARCHAR(100)`, `amount NUMERIC(15, 2)`, `currency VARCHAR(3) DEFAULT 'VND'`, `status VARCHAR(30)`, `gateway_pay_date VARCHAR(20)`, `bank_code VARCHAR(20)`, `signature_verified BOOLEAN`, `verification_source VARCHAR(64)`, `raw_payload JSONB`, `created_at TIMESTAMPTZ` | `idx_payment_transactions_order_id`, `idx_payment_transactions_status`, `idx_payment_transactions_created_at`, `uq_payment_transactions_ref` |
| **`audit_logs`** | Ghi nhận dấu vết kiểm toán hệ thống bất biến cho các hành vi quản trị nhạy cảm (phân quyền, khóa tài khoản, duyệt sự kiện, xuất báo cáo tài chính). | `id BIGSERIAL PK`, `action VARCHAR(64) NOT NULL`, `target_type VARCHAR(64) NOT NULL`, `target_id VARCHAR(64)`, `performed_by BIGINT REFERENCES users(id)`, `old_values JSONB`, `new_values JSONB`, `ip_address VARCHAR(45)`, `user_agent TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | `idx_audit_logs_action`, `idx_audit_logs_target`, `idx_audit_logs_performed_by`, `idx_audit_logs_created_at` |

---

### 2.2 Thay đổi kiểu dữ liệu cột (Column Data Type Conversions)

| Tên bảng | Tên cột | Kiểu dữ liệu cũ | Kiểu dữ liệu mới | Lý do kỹ thuật |
| :--- | :--- | :--- | :--- | :--- |
| `reports` | `id` | `INTEGER` | `BIGINT` (identity) | Đồng bộ định danh toàn hệ thống, tránh tràn số 32-bit (2.1 tỷ) khi hệ thống scale lớn. |
| `reports` | `reporter_id` | `INTEGER` | `BIGINT` | Khớp kiểu dữ liệu với khóa chính `users.id` (`BIGINT`), khắc phục lỗi cảnh báo mismatch FK. |
| `reports` | `resolved_by` | `INTEGER` | `BIGINT` | Khớp kiểu dữ liệu với khóa chính `users.id` (`BIGINT`). |
| `event_media_assets` | `id` | `INTEGER` | `BIGINT` (identity) | Tránh nguy cơ cạn kiệt dải số integer khi lưu trữ hàng triệu tài nguyên truyền thông. |
| `event_media_assets` | `account_id` | `INTEGER` | `BIGINT` | Khớp kiểu dữ liệu với `accounts.id` (`BIGINT`). |
| `event_media_assets` | `event_id` | `INTEGER` | `BIGINT` | Khớp kiểu dữ liệu với `events.id` (`BIGINT`). |

---

### 2.3 Chuẩn hóa giá trị mặc định tiền tệ (Currency Normalization)

| Tên bảng | Tên cột | Giá trị mặc định cũ | Giá trị mặc định mới | Hành động di chuyển dữ liệu |
| :--- | :--- | :--- | :--- | :--- |
| `organizers` | `currency` | `'USD'` hoặc NULL | `'VND'` | `UPDATE organizers SET currency = 'VND' WHERE currency IS NULL OR currency = 'USD'` |
| `events` | `currency` | `'USD'` hoặc NULL | `'VND'` | `UPDATE events SET currency = 'VND' WHERE currency IS NULL OR currency = 'USD'` |
| `orders` | `currency` | Mặc định hỗn hợp | `'VND'` | Ràng buộc kiểm tra `CHECK (currency IN ('VND', 'USD'))` |

---

### 2.4 Bảo toàn dấu vết thời gian & Nullability (Timestamptz Hardening)

| Tên bảng | Tên cột | Trạng thái cũ | Trạng thái mới | Hành động |
| :--- | :--- | :--- | :--- | :--- |
| `escrow_deficit_ledger` | `created_at` | `TIMESTAMPTZ NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Backfill giá trị thời gian hiện tại cho các hàng NULL trước khi thiết lập NOT NULL. |
| `reports` | `created_at` | `TIMESTAMPTZ NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Backfill và thiết lập NOT NULL. |
| `reports` | `updated_at` | `TIMESTAMPTZ NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Backfill và thiết lập NOT NULL. |
| `refund_requests` | `created_at` | `TIMESTAMPTZ NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Backfill và thiết lập NOT NULL. |
| `refund_requests` | `updated_at` | `TIMESTAMPTZ NULL` | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` | Backfill và thiết lập NOT NULL. |

---

### 2.5 Loại bỏ ràng buộc trùng lặp (Constraint Deduplication)

| Tên bảng | Ràng buộc bị loại bỏ | Ràng buộc chuẩn thay thế | Lý do |
| :--- | :--- | :--- | :--- |
| `ticket_tiers` | `check_ticket_tiers_remaining_non_negative` | `chk_ticket_tiers_remaining_quantity` | Trùng lặp chức năng kiểm tra `remaining_quantity >= 0`, làm chậm chu kỳ ghi dữ liệu. |
| `escrow_accounts` | `check_escrow_current_balance_non_negative` | `chk_escrow_accounts_balances` | Trùng lặp kiểm tra số dư khả dụng không âm. |

---

### 2.6 Thiết lập ràng buộc miền giá trị mới (Domain Check Constraints)

| Tên bảng | Tên ràng buộc | Định nghĩa điều kiện |
| :--- | :--- | :--- |
| `users` | `chk_users_role` | `role IN ('ATTENDEE', 'ORGANIZER', 'ADMIN')` |
| `events` | `chk_events_status` | `status IN ('DRAFT', 'LIVE', 'OPEN', 'PUBLISHED', 'PAUSED', 'COMPLETED', 'CANCELLED', 'ARCHIVED')` |
| `events` | `chk_events_type` | `type IN ('SINGLE', 'RECURRING')` |
| `events` | `chk_events_commission_rate` | `commission_rate >= 0.00 AND commission_rate <= 100.00` |
| `orders` | `chk_orders_status` | `status IN ('RESERVED', 'PENDING_PAYMENT', 'COMPLETED', 'PAID', 'CANCELLED', 'EXPIRED', 'REFUNDED', 'EXPIRED_PAYMENT_PENDING_REFUND', 'ABANDONED', 'DRAFT', 'PARTIALLY_REFUNDED', 'PENDING_RECONCILIATION', 'REFUND_REQUIRED', 'PENDING_MANUAL_REVIEW')` |
| `orders` | `chk_orders_payment_status` | `payment_status IN ('PENDING', 'UNPAID', 'AWAITING_PAYMENT', 'PAYMENT_RECEIVED', 'PAID', 'NO_PAYMENT_REQUIRED', 'PAYMENT_FAILED', 'REFUNDED', 'FAILED', 'CANCELLED', 'PARTIALLY_REFUNDED', 'LATE_PAYMENT_CAPTURED')` |
| `orders` | `chk_orders_payment_gateway` | `payment_gateway IS NULL OR payment_gateway IN ('VNPAY', 'MOMO', 'STRIPE', 'CARD', 'CREDIT_CARD', 'COMPLIMENTARY', 'GATEWAY_ONLINE', 'ONLINE_SANDBOX', 'FREE', 'OFFLINE', 'SANDBOX', 'MOCK', 'TEST')` |
| `orders` | `chk_orders_currency` | `currency IN ('VND', 'USD')` |
| `orders` | `chk_orders_financials` | `subtotal >= 0.00 AND discount_amount >= 0.00 AND total_tax >= 0.00 AND total_fee >= 0.00 AND total_gross >= 0.00 AND total_refunded >= 0.00` |
| `attendees` | `chk_attendees_status` | `status IN ('ACTIVE', 'CHECKED_IN', 'CANCELLED', 'AWAITING_PAYMENT', 'PENDING')` |
| `reports` | `chk_reports_target_type` | `target_type IN ('EVENT', 'ATTENDEE', 'USER', 'SYSTEM')` |
| `reports` | `chk_reports_reason` | `reason IN ('FRAUD', 'INAPPROPRIATE', 'MISLEADING', 'COPYRIGHT', 'POLICY_VIOLATION', 'TECHNICAL', 'OTHER')` |
| `reports` | `chk_reports_status` | `status IN ('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED')` |
| `refund_requests` | `chk_refund_requests_status` | `status IN ('PROCESSING', 'PENDING_RECONCILIATION', 'REFUND_REQUIRED', 'SUCCEEDED', 'FAILED', 'REJECTED', 'PENDING_MANUAL_REVIEW', 'STILL_PENDING')` |
| `refund_requests` | `chk_refund_requests_amount` | `amount > 0.00` |

---

### 2.7 Bổ sung chỉ mục hiệu năng (Performance Indexes Added)

| Tên chỉ mục | Bảng mục tiêu | Cột được đánh chỉ mục | Lý do kỹ thuật |
| :--- | :--- | :--- | :--- |
| `idx_reports_resolved_by` | `reports` | `resolved_by` | Khóa ngoại tham chiếu `users(id)` chưa có chỉ mục, gây Seq Scan khi truy vấn báo cáo theo Admin xử lý. |
| `idx_seat_reservations_order_id` | `seat_reservations` | `order_id` | Tối ưu hóa truy vấn tìm kiếm chỗ ngồi đã đặt theo đơn hàng (`WHERE order_id = $1`). |
| `idx_payouts_account_id` | `payouts` | `account_id` | Tối ưu hóa bảng điều khiển thanh toán Organizer Dashboard theo tài khoản tổ chức. |
| `idx_payouts_event_id` | `payouts` | `event_id` | Tối ưu hóa truy vấn đối soát doanh thu chi trả theo từng sự kiện cụ thể. |
| `idx_payment_transactions_created_at` | `payment_transactions` | `created_at DESC` | Tối ưu hóa xuất báo cáo tài chính và sắp xếp dòng tiền theo mốc thời gian gần nhất. |

---

### 2.8 Di chuyển dữ liệu lịch sử (Data Backfill)

* **Nguồn dữ liệu:** Bảng `orders` với các đơn hàng ở trạng thái `status IN ('COMPLETED', 'PAID')` và `total_gross > 0`.
* **Đích:** Bảng `payment_transactions`.
* **Kết quả:** Đã trích xuất và backfill thành công **64 bản ghi giao dịch lịch sử**.
* **Đảm bảo tính duy nhất:** Sử dụng mệnh đề `ON CONFLICT (transaction_reference) DO NOTHING`, đảm bảo không trùng lặp khi chạy lại kịch bản.

---

## 3. Lịch sử các phiên bản Migration trước đó (001 - 021 Reference)

| Mã Migration | Tên kịch bản | Nội dung cốt lõi |
| :--- | :--- | :--- |
| `001_core_schema.sql` | Core schema initialization | Khởi tạo 11 bảng cốt lõi và view `tickets` |
| `002_user_status.sql` | User status management | Thêm cờ `is_suspended`, `is_active` |
| `003_event_media_assets.sql` | Media asset tracking | Bổ sung bảng quản lý ảnh bìa và tệp mô tả |
| `004_event_approvals.sql` | Moderation workflows | Bổ sung bảng phê duyệt sự kiện của Admin |
| `005_seat_reservations.sql` | Reserved seating | Bổ sung bảng quản lý sơ đồ chỗ ngồi |
| `006_reports_incidents.sql` | Complaint & incident reports | Bổ sung bảng báo cáo sự cố và khiếu nại |
| `007_refund_requests.sql` | Outbox pattern refunds | Bổ sung bảng hàng đợi yêu cầu hoàn tiền đa giai đoạn |
| `008_escrow_accounting.sql` | Escrow ledgers | Bổ sung tài khoản tạm giữ và sổ nợ thâm hụt |
| `009-021` | Incremental patches | Bổ sung các cột mở rộng, webhook tokens, và security hardening |
| `022_production_database_redesign.sql` | Production Database Redesign | Toàn bộ các cải tiến chuẩn hóa, kiểu dữ liệu, constraints, và indexes nêu trên |
| **`023_supabase_full_production.sql`** | **Supabase Full Production Deployment** | **Khởi tạo bảng `stars` & `star_follows`, kích hoạt RLS đồng bộ trên 27 bảng `public`, thu hồi quyền Data API trên `migrations`, tối ưu `notifications` RLS (`initplan`), bổ sung chỉ mục FK `announcements.created_by`, bật `supabase_realtime`, và nạp đầy đủ 200 sự kiện, 200 tin tức, 100 stars, 1.001 tài nguyên media/PDF lên Supabase** |

---

## 4. Kết luận

Migration 022 và 023 đã hoàn thành việc củng cố cấu trúc dữ liệu và triển khai hoàn chỉnh hệ thống Ticketflow lên Supabase Production (`kmciluchcfajlawrwbgs`). Toàn bộ dữ liệu demo/test đã được dọn sạch, thay thế bằng 1.001 tệp WebP/PDF trên Supabase Storage cùng dữ liệu production thực tế trong PostgreSQL 17.
