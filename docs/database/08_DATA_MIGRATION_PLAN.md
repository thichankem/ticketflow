# 08. KẾ HOẠCH VÀ CHIẾN LƯỢC CHUYỂN ĐỔI DỮ LIỆU (DATA MIGRATION PLAN)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (Production Staging & Live)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. MỤC TIÊU & NGUYÊN TẮC BẢO TOÀN DỮ LIỆU

Quá trình chuyển đổi từ cấu trúc cơ sở dữ liệu cũ sang kiến trúc tái thiết kế mới phải tuân thủ nghiêm ngặt các nguyên tắc sau:
1. **Không làm mất mát dữ liệu (Zero Data Loss):** Toàn bộ 56 tài khoản người dùng, 54 sự kiện, 132 hạng vé, 85 đơn hàng, 170 vé điện tử và số dư ký quỹ hiện hữu phải được bảo toàn nguyên vẹn 100%.
2. **Không phá vỡ tính tương thích ngược (Zero Breaking Changes):** Mọi tên bảng, tên cột và chữ ký hàm mà backend services (`*.service.js`) và test suites đang truy vấn phải tiếp tục hoạt động trơn tru.
3. **Chuyển đổi kiểu an toàn (Safe Type Conversions):** Chuyển đổi các cột `integer` sang `bigint` mà không làm khóa bảng kéo dài (lock-free / minimal locking).
4. **Khả năng phục hồi (Rollback Capability):** Mọi bước thay đổi schema đều phải có kế hoạch hoàn tác (reversal script) và quy trình sao lưu điểm khôi phục (Snapshot / Point-in-time recovery).

---

## 2. QUY TRÌNH SAO LƯU DỰ PHÒNG (BACKUP & SNAPSHOT PROCEDURE)

Trước khi thực hiện bất kỳ câu lệnh DDL nào, kỹ sư vận hành phải tạo bản sao lưu toàn diện:

### 2.1. Sao Lưu Toàn Diện Cơ Sở Dữ Liệu Bằng `pg_dump`
```bash
# Tạo bản sao lưu toàn bộ cấu trúc và dữ liệu hiện tại
pg_dump "$DATABASE_URL" \
  --format=custom \
  --verbose \
  --file="backup_ticketflow_pre_redesign_$(date +%Y%m%d_%H%M%S).dump"
```

### 2.2. Kiểm Tra Tính Hợp Lệ Của Bản Sao Lưu (Verification)
```bash
# Kiểm tra nội dung bản sao lưu
pg_restore --list backup_ticketflow_pre_redesign_*.dump | head -n 30
```

---

## 3. CÁC BƯỚC THỰC THI CHUYỂN ĐỔI (PHASED EXECUTION STEPS)

Quá trình chuyển đổi được đóng gói thành tệp migration chuẩn hóa duy nhất:  
`backend/database/migrations/022_production_database_redesign.sql`

```
┌──────────────────────────────────────────────────────────────┐
│                  MIGRATION EXECUTION PHASES                  │
├──────────────────────────────────────────────────────────────┤
│ Giai đoạn 1: Chuẩn hóa kiểu dữ liệu & Sửa lỗi khóa ngoại     │
│   - reports.id, reporter_id, resolved_by: integer -> bigint   │
│   - event_media_assets.id, account_id, event_id -> bigint    │
│   - Fix default currency: accounts, organizers, events -> VND│
├──────────────────────────────────────────────────────────────┤
│ Giai đoạn 2: Khởi tạo bảng mới chuẩn hóa Enterprise          │
│   - CREATE TABLE audit_logs                                  │
│   - CREATE TABLE payment_transactions                        │
├──────────────────────────────────────────────────────────────┤
│ Giai đoạn 3: Chuyển dịch & Đổ dữ liệu lịch sử (Backfill)     │
│   - Backfill payment_transactions từ các đơn hàng completed  │
│   - Chuẩn hóa timestamp NOT NULL trên các bảng kiểm toán     │
├──────────────────────────────────────────────────────────────┤
│ Giai đoạn 4: Thiết lập các Ràng Buộc Kiểm Tra (Check Constr) │
│   - Add CHECK constraints trên orders, events, ticket_tiers  │
│   - Loại bỏ các check constraints trùng lặp                  │
├──────────────────────────────────────────────────────────────┤
│ Giai đoạn 5: Tối ưu hóa Chỉ Mục & Hoàn tất Kiểm Tra         │
│   - Bổ sung Covering Indexes cho foreign keys còn thiếu      │
│   - Bổ sung Partial Indexes cho query tải cao                │
└──────────────────────────────────────────────────────────────┘
```

### 3.1. Chi Tiết Giai Đoạn 1: Chuẩn Hóa Kiểu Dữ Liệu
Chuyển đổi kiểu dữ liệu các cột khóa ngoại từ `integer` sang `bigint`:
```sql
-- 1.1. Sửa bảng reports
ALTER TABLE "public"."reports" 
  ALTER COLUMN "id" TYPE BIGINT,
  ALTER COLUMN "reporter_id" TYPE BIGINT,
  ALTER COLUMN "resolved_by" TYPE BIGINT;

-- 1.2. Sửa bảng event_media_assets
ALTER TABLE "public"."event_media_assets"
  ALTER COLUMN "id" TYPE BIGINT,
  ALTER COLUMN "account_id" TYPE BIGINT,
  ALTER COLUMN "event_id" TYPE BIGINT;

-- 1.3. Chuẩn hóa mặc định tiền tệ VND
ALTER TABLE "public"."organizers" ALTER COLUMN "currency" SET DEFAULT 'VND';
UPDATE "public"."organizers" SET "currency" = 'VND' WHERE "currency" = 'USD';

ALTER TABLE "public"."events" ALTER COLUMN "currency" SET DEFAULT 'VND';
UPDATE "public"."events" SET "currency" = 'VND' WHERE "currency" = 'USD';
```

### 3.2. Chi Tiết Giai Đoạn 2: Khởi Tạo Bảng Mới
```sql
-- 2.1. Tạo bảng nhật ký kiểm toán hệ thống
CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" BIGSERIAL PRIMARY KEY,
    "actor_id" BIGINT REFERENCES "public"."users"("id") ON DELETE SET NULL,
    "actor_email" VARCHAR(255),
    "actor_role" VARCHAR(50),
    "action" VARCHAR(100) NOT NULL,
    "target_type" VARCHAR(50) NOT NULL,
    "target_id" VARCHAR(100) NOT NULL,
    "old_values" JSONB,
    "new_values" JSONB,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2.2. Tạo bảng chi tiết giao dịch cổng thanh toán chuẩn 3NF
CREATE TABLE IF NOT EXISTS "public"."payment_transactions" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_id" BIGINT NOT NULL REFERENCES "public"."orders"("id") ON DELETE CASCADE,
    "transaction_reference" VARCHAR(120) NOT NULL UNIQUE,
    "provider" VARCHAR(50) NOT NULL,
    "provider_txn_ref" VARCHAR(100),
    "amount" NUMERIC(15, 2) NOT NULL,
    "currency" VARCHAR(3) DEFAULT 'VND' NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "gateway_pay_date" VARCHAR(20),
    "bank_code" VARCHAR(20),
    "signature_verified" BOOLEAN DEFAULT FALSE NOT NULL,
    "verification_source" VARCHAR(64) DEFAULT 'AUTHENTICATED_GATEWAY_WEBHOOK' NOT NULL,
    "raw_payload" JSONB,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

### 3.3. Chi Tiết Giai Đoạn 3: Đổ Dữ Liệu Lịch Sử (Data Backfill)
Trích xuất các đơn hàng đã thanh toán thành công trong bảng `orders` để điền vào bảng mới `payment_transactions`:
```sql
INSERT INTO "public"."payment_transactions" (
    order_id, transaction_reference, provider, provider_txn_ref,
    amount, currency, status, gateway_pay_date, bank_code,
    signature_verified, verification_source, created_at
)
SELECT 
    id,
    COALESCE(payment_transaction_id, 'LEGACY-TXN-' || id || '-' || EXTRACT(EPOCH FROM created_at)::BIGINT),
    COALESCE(payment_gateway, 'VNPAY'),
    COALESCE(provider_txn_ref, short_id),
    total_gross,
    currency,
    'SUCCESS',
    vnp_pay_date,
    vnp_bank_code,
    COALESCE(provider_ref_verified, TRUE),
    COALESCE(verification_source, 'LEGACY_BACKFILL'),
    created_at
FROM "public"."orders"
WHERE status = 'COMPLETED' AND total_gross > 0
ON CONFLICT (transaction_reference) DO NOTHING;
```

---

## 4. QUY TRÌNH HOÀN TÁC KHI XẢY RA SỰ CỐ (ROLLBACK STRATEGY)

Trong tình huống bất khả kháng phát sinh lỗi nghiêm trọng trong quá trình chuyển đổi:
1. **Khôi phục cấu trúc bằng SQL:**
   ```sql
   DROP TABLE IF EXISTS "public"."audit_logs" CASCADE;
   DROP TABLE IF EXISTS "public"."payment_transactions" CASCADE;
   -- Khôi phục kiểu dữ liệu nếu cần
   ```
2. **Khôi phục toàn bộ từ tệp sao lưu (Full Recovery):**
   ```bash
   pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" \
     backup_ticketflow_pre_redesign_*.dump
   ```
3. Chạy lại test suite để kiểm tra tính nguyên vẹn sau phục hồi.
