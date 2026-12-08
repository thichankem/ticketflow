# 05. QUAN HỆ VÀ RÀNG BUỘC TOÀN VẸN (RELATIONSHIPS AND CONSTRAINTS)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. MA TRẬN KHÓA NGOẠI & HÀNH VI LIÊN ĐỚI (FOREIGN KEY CONSTRAINTS)

Bảng tổng hợp chi tiết toàn bộ các khóa ngoại, bảng cha - con và hành vi xóa (`ON DELETE`) / cập nhật (`ON UPDATE`) được chuẩn hóa trên cơ sở dữ liệu:

| Bảng Con (Table) | Tên Ràng Buộc (Constraint Name) | Cột Khóa Ngoại (FK Column) | Bảng Cha (Referenced Table) | Cột Khóa Chính (PK Column) | ON DELETE | ON UPDATE |
|:---|:---|:---|:---|:---|:---|:---|
| `users` | `users_account_id_fkey` | `account_id` | `accounts` | `id` | `SET NULL` | `NO ACTION` |
| `account_users` | `account_users_account_id_fkey` | `account_id` | `accounts` | `id` | `CASCADE` | `NO ACTION` |
| `account_users` | `account_users_user_id_fkey` | `user_id` | `users` | `id` | `CASCADE` | `NO ACTION` |
| `account_users` | `account_users_invited_by_user_id_fkey` | `invited_by_user_id` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `organizers` | `organizers_account_id_fkey` | `account_id` | `accounts` | `id` | `CASCADE` | `NO ACTION` |
| `events` | `events_account_id_fkey` | `account_id` | `accounts` | `id` | `CASCADE` | `NO ACTION` |
| `events` | `events_organizer_id_fkey` | `organizer_id` | `organizers` | `id` | `SET NULL` | `NO ACTION` |
| `events` | `events_user_id_fkey` | `user_id` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `event_settings` | `event_settings_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `event_media_assets` | `event_media_assets_account_id_fkey` | `account_id` | `accounts` | `id` | `CASCADE` | `NO ACTION` |
| `event_media_assets` | `event_media_assets_event_id_fkey` | `event_id` | `events` | `id` | `SET NULL` | `NO ACTION` |
| `event_favorites` | `event_favorites_user_id_fkey` | `user_id` | `users` | `id` | `CASCADE` | `NO ACTION` |
| `event_favorites` | `event_favorites_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `ticket_tiers` | `ticket_tiers_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `promo_codes` | `promo_codes_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `orders` | `orders_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `orders` | `orders_user_id_fkey` | `user_id` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `orders` | `orders_promo_code_id_fkey` | `promo_code_id` | `promo_codes` | `id` | `SET NULL` | `NO ACTION` |
| `order_items` | `order_items_order_id_fkey` | `order_id` | `orders` | `id` | `CASCADE` | `NO ACTION` |
| `order_items` | `order_items_ticket_tier_id_fkey` | `ticket_tier_id` | `ticket_tiers` | `id` | `RESTRICT` | `NO ACTION` |
| `attendees` | `attendees_order_id_fkey` | `order_id` | `orders` | `id` | `CASCADE` | `NO ACTION` |
| `attendees` | `attendees_ticket_tier_id_fkey` | `ticket_tier_id` | `ticket_tiers` | `id` | `RESTRICT` | `NO ACTION` |
| `attendees` | `attendees_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `attendees` | `attendees_checked_in_by_fkey` | `checked_in_by` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `payment_transactions` | `payment_transactions_order_id_fkey` | `order_id` | `orders` | `id` | `CASCADE` | `NO ACTION` |
| `escrow_accounts` | `escrow_accounts_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `escrow_deficit_ledger` | `escrow_deficit_ledger_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `escrow_deficit_ledger` | `escrow_deficit_ledger_order_id_fkey` | `order_id` | `orders` | `id` | `SET NULL` | `NO ACTION` |
| `refund_requests` | `refund_requests_order_id_fkey` | `order_id` | `orders` | `id` | `CASCADE` | `NO ACTION` |
| `seat_reservations` | `seat_reservations_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `seat_reservations` | `seat_reservations_order_id_fkey` | `order_id` | `orders` | `id` | `CASCADE` | `NO ACTION` |
| `reports` | `reports_reporter_id_fkey` | `reporter_id` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `reports` | `reports_resolved_by_fkey` | `resolved_by` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `news_posts` | `news_posts_event_id_fkey` | `event_id` | `events` | `id` | `SET NULL` | `NO ACTION` |
| `news_posts` | `news_posts_author_id_fkey` | `author_id` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `announcements` | `announcements_created_by_fkey` | `created_by` | `users` | `id` | `SET NULL` | `NO ACTION` |
| `notifications` | `notifications_user_id_fkey` | `user_id` | `users` | `id` | `CASCADE` | `NO ACTION` |
| `notifications` | `notifications_event_id_fkey` | `event_id` | `events` | `id` | `CASCADE` | `NO ACTION` |
| `audit_logs` | `audit_logs_actor_id_fkey` | `actor_id` | `users` | `id` | `SET NULL` | `NO ACTION` |

---

## 2. RÀNG BUỘC DUY NHẤT (UNIQUE CONSTRAINTS)

Bảo đảm tính độc nhất không trùng lặp trên các định danh nghiệp vụ:

| Tên Bảng (Table) | Tên Ràng Buộc (Constraint Name) | Cột Ràng Buộc (Unique Columns) | Mục Đích Nghiệp Vụ |
|:---|:---|:---|:---|
| `accounts` | `accounts_short_id_key` | `short_id` | Đảm bảo mã ngắn tổ chức không trùng |
| `users` | `users_email_key` | `email` | Đảm bảo mỗi email chỉ đăng ký 1 tài khoản duy nhất |
| `account_users` | `uq_account_users_account_user_role` | `(account_id, user_id, role)` | Ngăn chặn gán trùng vai trò trong cùng 1 tổ chức |
| `events` | `events_short_id_key` | `short_id` | Đảm bảo mã ngắn sự kiện không trùng |
| `event_settings` | `event_settings_event_id_key` | `event_id` | Đảm bảo mỗi sự kiện chỉ có đúng 1 bản ghi cấu hình |
| `event_media_assets`| `event_media_assets_storage_path_key` | `storage_path` | Đảm bảo đường dẫn tệp trên đám mây là duy nhất |
| `event_favorites` | `uq_user_event_favorite` | `(user_id, event_id)` | Người dùng chỉ có thể thích một sự kiện một lần |
| `promo_codes` | `uq_promo_codes_event_id_code` | `(event_id, code)` | Mã giảm giá là duy nhất trong phạm vi mỗi sự kiện |
| `orders` | `orders_short_id_key` | `short_id` | Mã đơn hàng ngắn gửi khách là duy nhất toàn sàn |
| `orders` | `orders_public_id_key` | `public_id` | Token công khai truy cập biên nhận là duy nhất |
| `orders` | `uq_orders_refund_idempotency_key` | `refund_idempotency_key WHERE NOT NULL` | Chống gửi trùng yêu cầu hoàn tiền |
| `attendees` | `attendees_short_id_key` | `short_id` | Mã vé tham dự công khai là duy nhất |
| `attendees` | `attendees_public_id_key` | `public_id` | Token bí mật tra cứu vé là duy nhất |
| `attendees` | `idx_attendees_barcode` | `barcode WHERE barcode IS NOT NULL` | Mã vector QR không thể bị cấp trùng cho 2 vé |
| `payment_transactions` | `payment_transactions_ref_key` | `transaction_reference` | Mã giao dịch phía ngân hàng là duy nhất toàn sàn |
| `refund_requests` | `refund_requests_idempotency_key_key` | `idempotency_key` | Khóa chống trùng lặp outbox hoàn tiền |
| `seat_reservations`| `uq_event_seat` | `(event_id, seat_key)` | Một vị trí ghế không thể bị 2 người cùng giữ |

---

## 3. RÀNG BUỘC KIỂM TRA TOÀN VẸN (CHECK CONSTRAINTS)

Bảo vệ tính đúng đắn của dữ liệu ngay tại tầng lưu trữ cơ sở dữ liệu (Database-level Invariant Defense):

### 3.1. Phân Hệ Người Dùng & Phân Quyền
```sql
ALTER TABLE users 
  ADD CONSTRAINT chk_users_role 
  CHECK (role IN ('ATTENDEE', 'ORGANIZER', 'ADMIN'));
```

### 3.2. Phân Hệ Sự Kiện
```sql
ALTER TABLE events 
  ADD CONSTRAINT chk_events_status 
  CHECK (status IN ('DRAFT', 'LIVE', 'PAUSED', 'COMPLETED', 'CANCELLED', 'ARCHIVED')),
  ADD CONSTRAINT chk_events_type 
  CHECK (type IN ('SINGLE', 'RECURRING')),
  ADD CONSTRAINT chk_events_category 
  CHECK (category IN ('TECH', 'MUSIC', 'SPORTS', 'FILM', 'COMMUNITY', 'BUSINESS', 'DESIGN', 'FOOD', 'ENTERTAINMENT', 'EDUCATION', 'OTHER')),
  ADD CONSTRAINT chk_events_commission_rate 
  CHECK (commission_rate >= 0.00 AND commission_rate <= 100.00);
```

### 3.3. Phân Hệ Hạng Vé & Tồn Kho Nguyên Tử
```sql
ALTER TABLE ticket_tiers 
  ADD CONSTRAINT chk_ticket_tiers_price 
  CHECK (price >= 0.00),
  ADD CONSTRAINT chk_ticket_tiers_initial_quantity 
  CHECK (initial_quantity >= 0),
  ADD CONSTRAINT chk_ticket_tiers_remaining_quantity 
  CHECK (remaining_quantity >= 0 AND remaining_quantity <= initial_quantity),
  ADD CONSTRAINT chk_ticket_tiers_min_max 
  CHECK (min_per_order <= max_per_order),
  ADD CONSTRAINT chk_ticket_tiers_type 
  CHECK (type IN ('PAID', 'FREE', 'DONATION', 'TIERED'));
```

### 3.4. Phân Hệ Mã Giảm Giá
```sql
ALTER TABLE promo_codes 
  ADD CONSTRAINT chk_promo_codes_discount 
  CHECK (discount >= 0.00),
  ADD CONSTRAINT chk_promo_codes_type 
  CHECK (discount_type IN ('PERCENTAGE', 'FIXED', 'NONE')),
  ADD CONSTRAINT chk_promo_codes_usage 
  CHECK (order_usage_count >= 0 AND (max_allowed_usages IS NULL OR order_usage_count <= max_allowed_usages));
```

### 3.5. Phân Hệ Đơn Hàng & Tài Chính
```sql
ALTER TABLE orders 
  ADD CONSTRAINT chk_orders_status 
  CHECK (status IN ('RESERVED', 'PENDING_PAYMENT', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'REFUNDED', 'EXPIRED_PAYMENT_PENDING_REFUND', 'ABANDONED')),
  ADD CONSTRAINT chk_orders_payment_status 
  CHECK (payment_status IN ('UNPAID', 'AWAITING_PAYMENT', 'PAYMENT_RECEIVED', 'NO_PAYMENT_REQUIRED', 'PAYMENT_FAILED', 'REFUNDED', 'LATE_PAYMENT_CAPTURED')),
  ADD CONSTRAINT chk_orders_payment_gateway 
  CHECK (payment_gateway IS NULL OR payment_gateway IN ('VNPAY', 'MOMO', 'STRIPE', 'GATEWAY_ONLINE', 'ONLINE_SANDBOX', 'FREE')),
  ADD CONSTRAINT chk_orders_currency 
  CHECK (currency IN ('VND', 'USD')),
  ADD CONSTRAINT chk_orders_subtotal 
  CHECK (subtotal >= 0.00),
  ADD CONSTRAINT chk_orders_discount 
  CHECK (discount_amount >= 0.00),
  ADD CONSTRAINT chk_orders_total_tax 
  CHECK (total_tax >= 0.00),
  ADD CONSTRAINT chk_orders_total_fee 
  CHECK (total_fee >= 0.00),
  ADD CONSTRAINT chk_orders_total_gross 
  CHECK (total_gross >= 0.00),
  ADD CONSTRAINT chk_orders_total_refunded 
  CHECK (total_refunded >= 0.00);

ALTER TABLE order_items 
  ADD CONSTRAINT chk_order_items_quantity 
  CHECK (quantity > 0),
  ADD CONSTRAINT chk_order_items_price 
  CHECK (price >= 0.00),
  ADD CONSTRAINT chk_order_items_total_gross 
  CHECK (total_gross >= 0.00);
```

### 3.6. Phân Hệ Vé Người Tham Dự & Check-in
```sql
ALTER TABLE attendees 
  ADD CONSTRAINT chk_attendees_status 
  CHECK (status IN ('ACTIVE', 'CHECKED_IN', 'CANCELLED', 'AWAITING_PAYMENT'));
```

### 3.7. Phân Hệ Sổ Cái Ký Quỹ & Nợ Thâm Hụt
```sql
ALTER TABLE escrow_accounts 
  ADD CONSTRAINT chk_escrow_gross_revenue 
  CHECK (gross_revenue >= 0.00),
  ADD CONSTRAINT chk_escrow_refunded_amount 
  CHECK (refunded_amount >= 0.00),
  ADD CONSTRAINT chk_escrow_current_balance 
  CHECK (current_balance >= 0.00),
  ADD CONSTRAINT chk_escrow_commission_held 
  CHECK (commission_held >= 0.00),
  ADD CONSTRAINT chk_escrow_deficit_amount 
  CHECK (deficit_amount >= 0.00),
  ADD CONSTRAINT chk_escrow_payout_status 
  CHECK (payout_status IN ('HOLDING', 'REQUESTED', 'APPROVED', 'RELEASED', 'DISPUTED', 'DEFICIT_RECOVERY'));

ALTER TABLE escrow_deficit_ledger 
  ADD CONSTRAINT chk_escrow_deficit_shortage 
  CHECK (shortage_amount > 0.00);
```

### 3.8. Phân Hệ Khiếu Nại & Báo Cáo
```sql
ALTER TABLE reports 
  ADD CONSTRAINT chk_reports_target_type 
  CHECK (target_type IN ('EVENT', 'ATTENDEE', 'USER', 'SYSTEM')),
  ADD CONSTRAINT chk_reports_reason 
  CHECK (reason IN ('FRAUD', 'INAPPROPRIATE', 'MISLEADING', 'COPYRIGHT', 'POLICY_VIOLATION', 'TECHNICAL', 'OTHER')),
  ADD CONSTRAINT chk_reports_status 
  CHECK (status IN ('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'));
```

---

## 4. KẾT LUẬN

Hệ thống ràng buộc toàn vẹn được thiết kế theo nguyên tắc "Phòng thủ theo chiều sâu" (Defense in Depth):
1. **Toàn vẹn thực thể (Entity Integrity):** Mọi bảng đều có khóa chính dạng `BIGINT` đơn nhất.
2. **Toàn vẹn tham chiếu (Referential Integrity):** 39 khóa ngoại liên kết đồng nhất với chiến lược `CASCADE` / `RESTRICT` / `SET NULL` chuẩn xác.
3. **Toàn vẹn miền giá trị (Domain Integrity):** Ràng buộc kiểu dữ liệu và tập hợp check constraints chặt chẽ loại bỏ hoàn toàn khả năng lọt dữ liệu rác.
4. **Toàn vẹn người dùng định nghĩa (User-defined Integrity):** Khóa kho vé nguyên tử và sổ cái ký quỹ tự động bảo vệ số dư tài chính khỏi hiện tượng gian lận và double-spending.
