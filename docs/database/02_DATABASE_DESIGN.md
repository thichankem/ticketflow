# 02. KIẾN TRÚC VÀ THIẾT KẾ CƠ SỞ DỮ LIỆU TÁI CẤU TRÚC (DATABASE DESIGN SPECIFICATION)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (Enterprise Production Standard)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. NGUYÊN TẮC THIẾT KẾ & CHIẾN LƯỢC CHUẨN HÓA

### 1.1. Chuẩn Hóa Đến 3NF & Denormalization Có Kiểm Soát
Hệ thống cơ sở dữ liệu TicketFlow được thiết kế tuân thủ nghiêm ngặt **Dạng chuẩn 3 (Third Normal Form - 3NF)** nhằm loại bỏ hoàn toàn các dị thường khi thêm (insert), xóa (delete) và sửa (update):
- **1NF:** Mọi cột đều chứa giá trị nguyên tử (atomic values). Các cấu trúc phức hợp như danh sách ảnh, tệp đính kèm được chuẩn hóa hoặc lưu trữ dưới dạng cấu trúc JSONB có schema xác định khi không tham gia vào quan hệ ràng buộc (ví dụ: `blog_content`, `pdf_attachments`).
- **2NF:** Mọi thuộc tính không khóa đều phụ thuộc hàm toàn phần vào khóa chính (Primary Key). Không tồn tại sự phụ thuộc một phần vào khóa phức hợp.
- **3NF:** Không tồn tại phụ thuộc bắc cầu (transitive dependency) giữa các thuộc tính không khóa.

#### Denormalization Có Kiểm Soát (Deliberate Denormalization Justifications)
Để đảm bảo hiệu năng tối đa trong các kịch bản chịu tải cao (Flash Sale hàng ngàn request/giây và Quét mã QR vào cổng sub-10ms), một số trường được denormalize có chủ đích kèm giải trình kỹ thuật:
1. **`attendees.event_id`:** Về lý thuyết, `attendee -> order_item -> ticket_tier -> event`. Tuy nhiên, nhân viên soát vé quét mã QR tại cổng cần xác minh vé thuộc sự kiện hiện tại trong thời gian dưới 5ms. Việc lưu trực tiếp `event_id` trên `attendees` cho phép đánh chỉ mục phức hợp `(event_id, status)` và `(barcode)` mà không phải JOIN qua 3 bảng trung gian.
2. **`orders.total_gross`:** Được lưu trữ trực tiếp trên `orders` để phục vụ tổng hợp báo cáo doanh thu tức thì (`SUM(total_gross)`) mà không cần quét bảng `order_items`. Tính toàn vẹn được bảo vệ bởi transaction trong `orders.service.js`.
3. **`ticket_tiers.remaining_quantity`:** Được lưu trực tiếp và cập nhật nguyên tử bằng phép toán đại số `remaining_quantity = remaining_quantity - $1 WHERE remaining_quantity >= $1`, tránh phải đếm `COUNT(active_orders)` trên mỗi lượt mua vé.

---

## 2. PHÂN HỆ VÀ CÁC THỰC THỂ DỮ LIỆU (DOMAIN MODULES)

Kiến trúc CSDL được chia thành 8 phân hệ chuyên biệt với ranh giới rõ ràng:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   TICKETFLOW ENTERPRISE DATABASE ARCHITECTURE          │
├─────────────────────┬──────────────────────┬───────────────────────────┤
│ 1. IAM & Tenants    │ 2. Events & Settings │ 3. Tiers & Inventory      │
│  - accounts         │  - events            │  - ticket_tiers           │
│  - users            │  - event_settings    │  - promo_codes            │
│  - account_users    │  - event_media_assets│  - (tickets view)         │
│  - organizers       │  - event_favorites   │                           │
├─────────────────────┼──────────────────────┼───────────────────────────┤
│ 4. Orders & Hold    │ 5. Finance & Ledger  │ 6. Gates & Attendees      │
│  - orders           │  - payment_transact* │  - attendees              │
│  - order_items      │  - escrow_accounts   │  - seat_reservations      │
│                     │  - escrow_deficit_ld │                           │
│                     │  - refund_requests   │                           │
│                     │  - payouts (compat)  │                           │
├─────────────────────┼──────────────────────┴───────────────────────────┤
│ 7. Feed & Comms     │ 8. Audit, Safety & Moderation                     │
│  - news_posts       │  - audit_logs (Mới - Chuẩn Enterprise)            │
│  - announcements    │  - reports                                       │
│  - notifications    │  - migrations                                    │
└─────────────────────┴──────────────────────────────────────────────────┘
```

---

## 3. THIẾT KẾ CHI TIẾT TỪNG PHÂN HỆ

### 3.1. Phân Hệ 1: Danh Tính, Tài Khoản & Người Thuê (IAM & Tenant Module)
- **`accounts` (Tenant Boundary):** Đại diện cho một tổ chức vận hành sự kiện.
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa định danh công khai: `short_id VARCHAR(32) UNIQUE NOT NULL`.
  - Tiền tệ tổ chức: `currency_code VARCHAR(3) DEFAULT 'VND' NOT NULL`.
  - Trạng thái đình chỉ: `is_suspended BOOLEAN DEFAULT FALSE NOT NULL`.
  - Dấu vết thời gian: `created_at`, `updated_at`, `deleted_at`.
- **`users` (Global Users):** Toàn bộ người dùng đăng nhập hệ thống (Attendee, Organizer, Admin).
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Email chuẩn hóa: `email VARCHAR(255) UNIQUE NOT NULL` (lưu chữ thường).
  - Mật khẩu mã hóa: `password VARCHAR(255) NOT NULL` (Bcrypt 10 rounds).
  - Vai trò RBAC: `role VARCHAR(30) DEFAULT 'ATTENDEE' NOT NULL CHECK (role IN ('ATTENDEE','ORGANIZER','ADMIN'))`.
  - Khóa ngoại liên kết tổ chức: `account_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL`.
  - Hồ sơ cá nhân: `first_name`, `last_name`, `phone`, `avatar_url`, `description`.
  - Đình chỉ tài khoản: `is_suspended BOOLEAN DEFAULT FALSE NOT NULL`.
- **`account_users` (Tenant Membership Pivot):** Bảng nối User và Account cho mô hình đa người thuê.
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `account_id BIGINT REFERENCES accounts(id) ON DELETE CASCADE`.
  - Khóa ngoại: `user_id BIGINT REFERENCES users(id) ON DELETE CASCADE`.
  - Ràng buộc duy nhất: `UNIQUE (account_id, user_id, role)`.
- **`organizers` (Public Organizer Profile):** Hồ sơ công khai hiển thị trên trang sự kiện.
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `account_id BIGINT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE`.
  - Tiền tệ mặc định: `currency VARCHAR(3) DEFAULT 'VND' NOT NULL` (khắc phục lỗi lệch `'USD'`).

### 3.2. Phân Hệ 2: Sự Kiện & Cấu Hình (Events & Settings Module)
- **`events` (Core Event Entity):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa công khai: `short_id VARCHAR(32) UNIQUE NOT NULL`, `slug VARCHAR(255) NOT NULL`.
  - Khóa ngoại: `account_id BIGINT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE`.
  - Khóa ngoại: `organizer_id BIGINT REFERENCES organizers(id) ON DELETE SET NULL`.
  - Khóa ngoại: `user_id BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Trạng thái vòng đời: `status VARCHAR(30) DEFAULT 'DRAFT' NOT NULL CHECK (status IN ('DRAFT','LIVE','PAUSED','COMPLETED','CANCELLED','ARCHIVED'))`.
  - Danh mục sự kiện: `category VARCHAR(50) DEFAULT 'MUSIC' NOT NULL CHECK (category IN ('TECH','MUSIC','SPORTS','FILM','COMMUNITY','BUSINESS','DESIGN','FOOD','ENTERTAINMENT','EDUCATION','OTHER'))`.
  - Tiền tệ: `currency VARCHAR(3) DEFAULT 'VND' NOT NULL`.
  - Tỷ lệ hoa hồng sàn: `commission_rate NUMERIC(4,2) DEFAULT 5.00 NOT NULL CHECK (commission_rate >= 0.00 AND commission_rate <= 100.00)`.
  - Ảnh đại diện & biểu ngữ: `cover TEXT`, `banner TEXT`.
  - Nội dung blog & tệp đính kèm: `blog_content JSONB DEFAULT '[]'`, `pdf_attachments JSONB DEFAULT '[]'`.
  - Chính sách hoàn tiền: `refund_policy JSONB NOT NULL`.
- **`event_settings` (1:1 Settings Extension):**
  - Khóa ngoại 1:1: `event_id BIGINT UNIQUE NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Thời gian giữ chỗ: `order_timeout_in_minutes INTEGER DEFAULT 15 NOT NULL`.
  - Phương thức thu thập thông tin khách: `attendee_details_collection_method VARCHAR(20) DEFAULT 'PER_TICKET' NOT NULL`.
- **`event_media_assets` (Cloud Storage Metadata):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY` (khắc phục `integer` thành `bigint`).
  - Khóa ngoại: `account_id BIGINT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE` (khắc phục `integer` thành `bigint`).
  - Khóa ngoại: `event_id BIGINT REFERENCES events(id) ON DELETE SET NULL` (khắc phục `integer` thành `bigint`).
  - Khóa duy nhất: `storage_path VARCHAR(500) UNIQUE NOT NULL`.
- **`event_favorites` (User Bookmark):**
  - Khóa ngoại: `user_id BIGINT REFERENCES users(id) ON DELETE CASCADE`.
  - Khóa ngoại: `event_id BIGINT REFERENCES events(id) ON DELETE CASCADE`.
  - Ràng buộc: `UNIQUE (user_id, event_id)`.

### 3.3. Phân Hệ 3: Hạng Vé & Mã Khuyến Mãi (Tiers & Discounts Module)
- **`ticket_tiers` (Ticket Inventory & Pricing):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Tên hạng vé: `title VARCHAR(255) NOT NULL`.
  - Giá vé: `price NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (price >= 0.00)`.
  - Loại hạng vé: `type VARCHAR(20) DEFAULT 'PAID' NOT NULL CHECK (type IN ('PAID','FREE','DONATION','TIERED'))`.
  - Kho vé ban đầu: `initial_quantity INTEGER NOT NULL CHECK (initial_quantity >= 0)`.
  - Kho vé khả dụng: `remaining_quantity INTEGER NOT NULL`.
  - Ràng buộc kho vé nguyên tử: `CONSTRAINT chk_ticket_tiers_remaining_quantity CHECK (remaining_quantity >= 0 AND remaining_quantity <= initial_quantity)`.
  - Giới hạn số lượng mua mỗi đơn: `min_per_order INTEGER DEFAULT 1 NOT NULL`, `max_per_order INTEGER DEFAULT 10 NOT NULL`, `CHECK (min_per_order <= max_per_order)`.
- **`tickets` (Backward-Compatibility View):**
  - View ánh xạ trực tiếp `ticket_tiers` để đảm bảo 100% tương thích với legacy query tests.
- **`promo_codes` (Discount Vouchers):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Mã giảm giá: `code VARCHAR(50) NOT NULL`.
  - Loại giảm giá: `discount_type VARCHAR(20) DEFAULT 'PERCENTAGE' NOT NULL CHECK (discount_type IN ('PERCENTAGE','FIXED','NONE'))`.
  - Giá trị giảm: `discount NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (discount >= 0.00)`.
  - Ràng buộc giới hạn lượt dùng: `CONSTRAINT chk_promo_codes_usage CHECK (order_usage_count >= 0 AND (max_allowed_usages IS NULL OR order_usage_count <= max_allowed_usages))`.
  - Ràng buộc duy nhất: `UNIQUE (event_id, code)`.

### 3.4. Phân Hệ 4: Đơn Hàng & Giữ Chỗ (Orders & Reservation Module)
- **`orders` (Master Orders & Checkouts):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Mã định danh công khai: `short_id VARCHAR(32) UNIQUE NOT NULL`, `public_id VARCHAR(64) UNIQUE NOT NULL`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Khóa ngoại: `user_id BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Trạng thái đơn hàng: `status VARCHAR(30) DEFAULT 'RESERVED' NOT NULL CHECK (status IN ('RESERVED','PENDING_PAYMENT','COMPLETED','CANCELLED','EXPIRED','REFUNDED','EXPIRED_PAYMENT_PENDING_REFUND','ABANDONED'))`.
  - Trạng thái thanh toán: `payment_status VARCHAR(30) DEFAULT 'AWAITING_PAYMENT' NOT NULL CHECK (payment_status IN ('UNPAID','AWAITING_PAYMENT','PAYMENT_RECEIVED','NO_PAYMENT_REQUIRED','PAYMENT_FAILED','REFUNDED','LATE_PAYMENT_CAPTURED'))`.
  - Cổng thanh toán: `payment_gateway VARCHAR(50) CHECK (payment_gateway IS NULL OR payment_gateway IN ('VNPAY','MOMO','STRIPE','GATEWAY_ONLINE','ONLINE_SANDBOX','FREE'))`.
  - Tiền tệ: `currency VARCHAR(3) DEFAULT 'VND' NOT NULL CHECK (currency IN ('VND','USD'))`.
  - Số tiền tài chính:
    - `subtotal NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (subtotal >= 0.00)`
    - `discount_amount NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (discount_amount >= 0.00)`
    - `total_tax NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (total_tax >= 0.00)`
    - `total_fee NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (total_fee >= 0.00)`
    - `total_gross NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (total_gross >= 0.00)`
    - `total_refunded NUMERIC(14,2) DEFAULT 0.00 NOT NULL CHECK (total_refunded >= 0.00)`
  - Thời hạn giữ chỗ: `reserved_until TIMESTAMPTZ`.
  - Băm bí mật phiên khách vãng lai: `session_secret_hash VARCHAR(64)`.
  - Khóa ngoại mã giảm giá: `promo_code_id BIGINT REFERENCES promo_codes(id) ON DELETE SET NULL`.
  - Khóa hoàn tiền Idempotency: `refund_idempotency_key VARCHAR(100)`.
- **`order_items` (Order Line Items):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`.
  - Khóa ngoại: `ticket_tier_id BIGINT NOT NULL REFERENCES ticket_tiers(id) ON DELETE RESTRICT`.
  - Số lượng: `quantity INTEGER NOT NULL CHECK (quantity > 0)`.
  - Đơn giá: `price NUMERIC(14,2) NOT NULL CHECK (price >= 0.00)`.
  - Thành tiền: `total_gross NUMERIC(14,2) NOT NULL CHECK (total_gross >= 0.00)`.

### 3.5. Phân Hệ 5: Giao Dịch Thanh Toán & Sổ Cái Ký Quỹ (Payment & Financial Ledger Module)
- **`payment_transactions` (Bảng Mới Chuẩn Hóa 3NF - Payment Ledger):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`.
  - Mã tham chiếu giao dịch cổng: `transaction_reference VARCHAR(120) NOT NULL UNIQUE`.
  - Nhà cung cấp: `provider VARCHAR(50) NOT NULL CHECK (provider IN ('VNPAY','MOMO','STRIPE','ONLINE_SANDBOX','FREE'))`.
  - Mã tham chiếu đơn hàng gửi cổng: `provider_txn_ref VARCHAR(100)`.
  - Số tiền giao dịch: `amount NUMERIC(15,2) NOT NULL CHECK (amount >= 0.00)`.
  - Tiền tệ: `currency VARCHAR(3) DEFAULT 'VND' NOT NULL`.
  - Trạng thái: `status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING','SUCCESS','FAILED','REFUNDED'))`.
  - Ngày giao dịch cổng: `gateway_pay_date VARCHAR(20)`.
  - Mã ngân hàng: `bank_code VARCHAR(20)`.
  - Xác thực chữ ký: `signature_verified BOOLEAN DEFAULT FALSE NOT NULL`.
  - Nguồn xác thực: `verification_source VARCHAR(64) DEFAULT 'AUTHENTICATED_GATEWAY_WEBHOOK' NOT NULL`.
  - Dữ liệu thô webhook: `raw_payload JSONB`.
  - Dấu vết thời gian: `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL`.
- **`escrow_accounts` (Event Escrow Ledger Balance):**
  - Khóa chính & Khóa ngoại: `event_id BIGINT PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE`.
  - Doanh thu gộp: `gross_revenue NUMERIC(15,2) DEFAULT 0.00 NOT NULL CHECK (gross_revenue >= 0.00)`.
  - Tiền đã hoàn: `refunded_amount NUMERIC(15,2) DEFAULT 0.00 NOT NULL CHECK (refunded_amount >= 0.00)`.
  - Số dư ký quỹ hiện tại: `current_balance NUMERIC(15,2) DEFAULT 0.00 NOT NULL CHECK (current_balance >= 0.00)`.
  - Hoa hồng sàn đang giữ: `commission_held NUMERIC(15,2) DEFAULT 0.00 NOT NULL CHECK (commission_held >= 0.00)`.
  - Trạng thái giải ngân: `payout_status VARCHAR(20) DEFAULT 'HOLDING' NOT NULL CHECK (payout_status IN ('HOLDING','REQUESTED','APPROVED','RELEASED','DISPUTED','DEFICIT_RECOVERY'))`.
  - Số tiền thâm hụt nợ: `deficit_amount NUMERIC(15,2) DEFAULT 0.00 NOT NULL CHECK (deficit_amount >= 0.00)`.
  - Thời điểm phát sinh thâm hụt: `deficit_occurred_at TIMESTAMPTZ`.
- **`escrow_deficit_ledger` (Shortage Debt Journal):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Khóa ngoại: `order_id BIGINT REFERENCES orders(id) ON DELETE SET NULL`.
  - Số tiền thâm hụt: `shortage_amount NUMERIC(15,2) NOT NULL CHECK (shortage_amount > 0.00)`.
  - Lý do: `reason TEXT`.
  - Dấu vết thời gian: `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL` (khắc phục `nullable = YES`).
- **`refund_requests` (Durable Outbox for Gateway Refunds):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`.
  - Khóa Idempotency duy nhất: `idempotency_key VARCHAR(120) UNIQUE NOT NULL`.
  - Số tiền hoàn: `amount NUMERIC(15,2) NOT NULL CHECK (amount > 0.00)`.
  - Trạng thái outbox: `status VARCHAR(30) DEFAULT 'PROCESSING' NOT NULL CHECK (status IN ('PROCESSING','PENDING_RECONCILIATION','REFUND_REQUIRED','SUCCEEDED','FAILED','REJECTED'))`.
  - Khóa điều phối worker: `worker_lease_id VARCHAR(100)`, `lease_expires_at TIMESTAMPTZ`.
  - Dấu vết thời gian: `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL`, `updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL`.

### 3.6. Phân Hệ 6: Vé Điện Tử & Cổng Soát Vé (Attendees & Check-in Module)
- **`attendees` (Individual Electronic Tickets & Badges):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa định danh công khai: `short_id VARCHAR(32) UNIQUE NOT NULL`, `public_id VARCHAR(64) UNIQUE NOT NULL`.
  - Khóa ngoại: `order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`.
  - Khóa ngoại: `ticket_tier_id BIGINT NOT NULL REFERENCES ticket_tiers(id) ON DELETE RESTRICT`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Thông tin người cầm vé: `first_name VARCHAR(100) NOT NULL`, `last_name VARCHAR(100) NOT NULL`, `email VARCHAR(255) NOT NULL`.
  - Trạng thái vé: `status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL CHECK (status IN ('ACTIVE','CHECKED_IN','CANCELLED','AWAITING_PAYMENT'))`.
  - Mã vạch QR Code: `barcode VARCHAR(100)` (Chỉ mục che phủ duy nhất khi NOT NULL).
  - Soát vé: `checked_in_at TIMESTAMPTZ`, `checked_in_by BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Lịch sử chuyển nhượng: `is_transferred BOOLEAN DEFAULT FALSE`, `transferred_at TIMESTAMPTZ`, `previous_barcode VARCHAR(100)`, `transfer_to_email VARCHAR(255)`, `barcode_history JSONB DEFAULT '[]'`.
- **`seat_reservations` (Seat Lock Table):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE`.
  - Khóa ngoại: `order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE`.
  - Mã ghế: `seat_key VARCHAR(50) NOT NULL`.
  - Ràng buộc ghế duy nhất: `UNIQUE (event_id, seat_key)`.
  - Trạng thái: `status VARCHAR(30) DEFAULT 'LOCKED' NOT NULL CHECK (status IN ('LOCKED','CONFIRMED'))`.

### 3.7. Phân Hệ 7: Bảng Tin & Truyền Thông (Feed & Communications Module)
- **`news_posts` (Organizer News & Feed):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `event_id BIGINT REFERENCES events(id) ON DELETE SET NULL`.
  - Khóa ngoại: `author_id BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Tiêu đề & nội dung: `title VARCHAR(255) NOT NULL`, `content TEXT NOT NULL`, `summary TEXT`.
  - Chuyên mục: `category VARCHAR(50) DEFAULT 'ANNOUNCEMENT' NOT NULL CHECK (category IN ('ANNOUNCEMENT','SCHEDULE','PROMO','GUIDE','GENERAL'))`.
  - Ghim bài viết: `is_pinned BOOLEAN DEFAULT FALSE NOT NULL`.
  - Lượt xem: `views_count INTEGER DEFAULT 0 NOT NULL CHECK (views_count >= 0)`.
  - Khối nội dung động: `blocks JSONB DEFAULT '[]'`, `pdf_attachments JSONB DEFAULT '[]'`.
- **`announcements` (Admin Broadcast Announcements):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `created_by BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Đối tượng nhận tin: `target_role VARCHAR(50) DEFAULT 'ALL' NOT NULL CHECK (target_role IN ('ALL','ORGANIZER','ATTENDEE'))`.
  - Loại thông báo: `type VARCHAR(50) DEFAULT 'GENERAL' NOT NULL CHECK (type IN ('GENERAL','SYSTEM','MAINTENANCE','EMERGENCY','PROMOTION'))`.
- **`notifications` (User Notification Inbox):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Khóa ngoại: `user_id BIGINT REFERENCES users(id) ON DELETE CASCADE`.
  - Khóa ngoại: `event_id BIGINT REFERENCES events(id) ON DELETE CASCADE`.
  - Trạng thái đã đọc: `is_read BOOLEAN DEFAULT FALSE NOT NULL`.

### 3.8. Phân Hệ 8: Kiểm Toán, An Toàn & Điều Hành (Audit, Safety & Moderation Module)
- **`audit_logs` (Bảng Mới Chuẩn Hóa Enterprise - System Audit Trail):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY`.
  - Người thực hiện: `actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL`.
  - Email & vai trò người thực hiện: `actor_email VARCHAR(255)`, `actor_role VARCHAR(50)`.
  - Tên hành động nghiệp vụ: `action VARCHAR(100) NOT NULL` (ví dụ: `USER_SUSPENDED`, `ROLE_CHANGED`, `EVENT_CANCELLED`, `MASS_REFUND_EXECUTED`, `PAYOUT_STATUS_UPDATED`, `REPORT_RESOLVED`).
  - Đối tượng chịu tác động: `target_type VARCHAR(50) NOT NULL` (ví dụ: `USER`, `EVENT`, `ORDER`, `REFUND`, `REPORT`).
  - Định danh đối tượng: `target_id VARCHAR(100) NOT NULL`.
  - Dữ liệu thay đổi: `old_values JSONB`, `new_values JSONB`.
  - Dấu vết mạng: `ip_address VARCHAR(45)`, `user_agent TEXT`.
  - Dấu vết thời gian: `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL`.
- **`reports` (Complaints & Moderation Console):**
  - Khóa chính: `id BIGSERIAL PRIMARY KEY` (khắc phục `SERIAL/integer` thành `BIGSERIAL/bigint`).
  - Khóa ngoại người báo cáo: `reporter_id BIGINT REFERENCES users(id) ON DELETE SET NULL` (khắc phục `integer` thành `bigint`).
  - Khóa ngoại người xử lý: `resolved_by BIGINT REFERENCES users(id) ON DELETE SET NULL` (khắc phục `integer` thành `bigint`).
  - Đối tượng bị báo cáo: `target_type VARCHAR(50) NOT NULL CHECK (target_type IN ('EVENT','ATTENDEE','USER','SYSTEM'))`.
  - Mã đối tượng: `target_id VARCHAR(100) NOT NULL`.
  - Lý do báo cáo: `reason VARCHAR(100) NOT NULL CHECK (reason IN ('FRAUD','INAPPROPRIATE','MISLEADING','COPYRIGHT','POLICY_VIOLATION','TECHNICAL','OTHER'))`.
  - Mô tả chi tiết: `description TEXT NOT NULL`.
  - Trạng thái xử lý: `status VARCHAR(50) DEFAULT 'PENDING' NOT NULL CHECK (status IN ('PENDING','INVESTIGATING','RESOLVED','DISMISSED'))`.
  - Dấu vết thời gian: `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL`, `updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL` (khắc phục `nullable = YES`).

---

## 4. CHIẾN LƯỢC TOÀN VẸN THAM CHIẾU (FOREIGN KEY INTEGRITY STRATEGY)

Để bảo đảm tính toàn vẹn dữ liệu và tránh hiện tượng bản ghi mồ côi (orphaned records), các hành vi `ON DELETE` được quy định chặt chẽ theo phân cấp:
1. **`ON DELETE CASCADE`:** Áp dụng cho các thực thể phụ thuộc sống còn vào thực thể cha (Composition relationship):
   - Xóa `Account` $\rightarrow$ Xóa `AccountUsers`, `Organizers`, `Events`.
   - Xóa `Event` $\rightarrow$ Xóa `EventSettings`, `TicketTiers`, `PromoCodes`, `SeatReservations`, `EscrowAccounts`, `Notifications`.
   - Xóa `Order` $\rightarrow$ Xóa `OrderItems`, `Attendees`, `PaymentTransactions`, `RefundRequests`.
2. **`ON DELETE RESTRICT`:** Áp dụng cho các quan hệ bảo toàn giao dịch tài chính:
   - Xóa `TicketTier` khi đã có `OrderItems` $\rightarrow$ **Bị chặn lại (RESTRICT)** nhằm bảo vệ tính toàn vẹn lịch sử đơn hàng của người mua.
3. **`ON DELETE SET NULL`:** Áp dụng cho các khóa ngoại liên kết vai trò kiểm toán và người xử lý:
   - Xóa `User` $\rightarrow$ `Attendees.checked_in_by = NULL`, `Reports.resolved_by = NULL`, `Events.user_id = NULL`, `AuditLogs.actor_id = NULL` (bảo toàn `actor_email` để vẫn có vết kiểm toán).

---

## 5. KẾT LUẬN THIẾT KẾ

Thiết kế mới mở rộng và hoàn thiện hệ thống cơ sở dữ liệu TicketFlow:
- Bảo toàn 100% tên bảng và cột mà các câu lệnh hiện tại trong `*.service.js` đang gọi.
- Khắc phục triệt để các bất tương thích kiểu dữ liệu khóa ngoại (`reports`, `event_media_assets`).
- Thêm 2 bảng chuẩn hóa sản xuất: `payment_transactions` và `audit_logs`.
- Chuẩn hóa đồng bộ tiền tệ `VND` và kiểu dữ liệu `TIMESTAMPTZ`.
- Sẵn sàng triển khai production không downtime và tương thích tuyệt đối với PostgreSQL 15+.
