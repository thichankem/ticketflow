# 03. SƠ ĐỒ THỰC THỂ QUAN HỆ (ENTITY RELATIONSHIP DIAGRAM - ERD)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Định dạng:** Mermaid erDiagram  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. SƠ ĐỒ TOÀN CẢNH HỆ THỐNG CƠ SỞ DỮ LIỆU TICKETFLOW

Sơ đồ ERD dưới đây phản ánh chính xác cấu trúc toàn bộ các thực thể, thuộc tính, khóa chính (PK), khóa ngoại (FK), cardinality và optionality của cơ sở dữ liệu TicketFlow sau khi được tái thiết kế và tối ưu chuẩn production-ready:

```mermaid
erDiagram
    ACCOUNTS ||--o{ USERS : "has members"
    ACCOUNTS ||--o{ ACCOUNT_USERS : "defines membership"
    ACCOUNTS ||--o{ ORGANIZERS : "manages public profile"
    ACCOUNTS ||--o{ EVENTS : "owns events"
    ACCOUNTS ||--o{ EVENT_MEDIA_ASSETS : "owns media files"

    USERS ||--o{ ACCOUNT_USERS : "belongs to accounts"
    USERS ||--o{ EVENTS : "created by organizer user"
    USERS ||--o{ ORDERS : "places orders"
    USERS ||--o{ ATTENDEES : "scanned by gate staff"
    USERS ||--o{ NOTIFICATIONS : "receives alerts"
    USERS ||--o{ EVENT_FAVORITES : "saves favorites"
    USERS ||--o{ NEWS_POSTS : "authors news posts"
    USERS ||--o{ ANNOUNCEMENTS : "broadcasted by admin"
    USERS ||--o{ REPORTS : "files report as reporter"
    USERS ||--o{ REPORTS : "resolves report as admin"
    USERS ||--o{ AUDIT_LOGS : "triggers system actions"

    ORGANIZERS ||--o{ EVENTS : "public organizer branding"

    EVENTS ||--|| EVENT_SETTINGS : "1-to-1 checkout config"
    EVENTS ||--o{ TICKET_TIERS : "configures ticket tiers"
    EVENTS ||--o{ PROMO_CODES : "issues discount codes"
    EVENTS ||--o{ ORDERS : "receives bookings"
    EVENTS ||--o{ ATTENDEES : "hosts attendee tickets"
    EVENTS ||--|| ESCROW_ACCOUNTS : "1-to-1 holding ledger"
    EVENTS ||--o{ ESCROW_DEFICIT_LEDGER : "tracks shortage debt"
    EVENTS ||--o{ SEAT_RESERVATIONS : "locks seats temporarily"
    EVENTS ||--o{ EVENT_MEDIA_ASSETS : "linked media assets"
    EVENTS ||--o{ EVENT_FAVORITES : "favorited by users"
    EVENTS ||--o{ NEWS_POSTS : "related event announcements"
    EVENTS ||--o{ NOTIFICATIONS : "triggers restock alerts"

    TICKET_TIERS ||--o{ ORDER_ITEMS : "purchased in order line items"
    TICKET_TIERS ||--o{ ATTENDEES : "tier assigned to badge"

    PROMO_CODES ||--o{ ORDERS : "applied to order discount"

    ORDERS ||--o{ ORDER_ITEMS : "contains item lines"
    ORDERS ||--o{ ATTENDEES : "mints attendee badges"
    ORDERS ||--o{ PAYMENT_TRANSACTIONS : "recorded payment attempts"
    ORDERS ||--o{ REFUND_REQUESTS : "staged refund outbox"
    ORDERS ||--o{ SEAT_RESERVATIONS : "holds selected seats"
    ORDERS ||--o{ ESCROW_DEFICIT_LEDGER : "settled refund shortage"

    ACCOUNTS {
        bigint id PK
        varchar short_id UK "Unique external short slug"
        varchar name "Organization name"
        varchar email "Primary billing email"
        varchar currency_code "Default VND"
        varchar timezone "Default Asia/Ho_Chi_Minh"
        boolean is_suspended "Suspension flag"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    USERS {
        bigint id PK
        varchar email UK "Unique lowercase login email"
        varchar password "Bcrypt hash"
        varchar first_name
        varchar last_name
        varchar role "ATTENDEE, ORGANIZER, ADMIN"
        bigint account_id FK "References accounts.id"
        varchar phone "Contact telephone"
        text avatar_url "Profile photo"
        text description "Bio summary"
        boolean is_suspended "Admin ban flag"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    ACCOUNT_USERS {
        bigint id PK
        bigint account_id FK "References accounts.id"
        bigint user_id FK "References users.id"
        varchar role "ORGANIZER, ADMIN"
        boolean is_account_owner "Owner flag"
        varchar status "ACTIVE, INVITED, SUSPENDED"
        timestamptz created_at
        timestamptz updated_at
    }

    ORGANIZERS {
        bigint id PK
        bigint account_id FK "References accounts.id"
        varchar name "Brand name"
        varchar email "Public contact email"
        varchar phone "Hotline"
        varchar website "Official site"
        text description "Organizer bio"
        varchar currency "VND"
        text avatar_url "Logo image"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    EVENTS {
        bigint id PK
        varchar short_id UK "Short identifier"
        varchar slug "SEO URL slug"
        bigint account_id FK "References accounts.id"
        bigint organizer_id FK "References organizers.id"
        bigint user_id FK "References users.id"
        varchar title "Event headline"
        text description "Markdown or HTML details"
        varchar status "DRAFT, LIVE, PAUSED, COMPLETED, CANCELLED, ARCHIVED"
        varchar type "SINGLE, RECURRING"
        varchar category "TECH, MUSIC, SPORTS, etc."
        varchar currency "VND"
        numeric commission_rate "Platform commission percentage"
        varchar location "Venue address"
        varchar province_code "Province code e.g. HCM, HN"
        timestamptz start_date "Showtime start"
        timestamptz end_date "Showtime end"
        text cover "WebP / SVG cover url"
        text banner "WebP / SVG banner url"
        jsonb blog_content "Blocks of rich content"
        jsonb pdf_attachments "PDF metadata"
        jsonb refund_policy "Configured refund rules"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    EVENT_SETTINGS {
        bigint id PK
        bigint event_id UK,FK "References events.id"
        integer order_timeout_in_minutes "Hold time 15m"
        varchar attendee_details_collection_method "PER_TICKET or PER_ORDER"
        jsonb payment_providers "Allowed gateway list"
        timestamptz created_at
        timestamptz updated_at
    }

    TICKET_TIERS {
        bigint id PK
        bigint event_id FK "References events.id"
        varchar title "Tier title e.g. VIP, Standard"
        numeric price "Tier price in VND"
        varchar type "PAID, FREE, DONATION, TIERED"
        integer initial_quantity "Allocated capacity"
        integer remaining_quantity "Atomic available stock"
        integer min_per_order "Minimum checkout"
        integer max_per_order "Maximum checkout"
        boolean is_hidden "Hidden from public flag"
        integer sort_order "Display sequence"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    PROMO_CODES {
        bigint id PK
        bigint event_id FK "References events.id"
        varchar code "Uppercase coupon string"
        varchar discount_type "PERCENTAGE or FIXED"
        numeric discount "Discount value"
        varchar discount_applies_to "ORDER or EACH_PRODUCT"
        jsonb applicable_ticket_ids "Array of eligible tier IDs"
        integer max_allowed_usages "Redemption quota"
        integer order_usage_count "Depleted counter"
        timestamptz expiry_date "Coupon expiration"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    ORDERS {
        bigint id PK
        varchar short_id UK "Order short code"
        varchar public_id UK "Client token"
        bigint event_id FK "References events.id"
        bigint user_id FK "References users.id"
        varchar first_name "Buyer first name"
        varchar last_name "Buyer last name"
        varchar email "Buyer contact email"
        varchar status "RESERVED, PENDING_PAYMENT, COMPLETED, CANCELLED, EXPIRED, REFUNDED"
        varchar payment_status "UNPAID, PAYMENT_RECEIVED, NO_PAYMENT_REQUIRED, FAILED, REFUNDED"
        varchar payment_gateway "VNPAY, MOMO, STRIPE, ONLINE_SANDBOX, FREE"
        varchar currency "VND"
        numeric subtotal "Sum of items"
        numeric discount_amount "Deducted promo"
        numeric total_tax "Calculated tax"
        numeric total_fee "Service surcharge"
        numeric total_gross "Grand payable total"
        numeric total_refunded "Settled refunds"
        bigint promo_code_id FK "References promo_codes.id"
        varchar promo_code "Denormalized coupon"
        varchar session_secret_hash "Guest IDOR protection"
        varchar payment_transaction_id "Provider transaction id"
        varchar provider_txn_ref "Reference sent to provider"
        varchar refund_status "NONE, PROCESSING, SUCCEEDED"
        varchar refund_idempotency_key "Refund dedup key"
        timestamptz reserved_until "15m expiration point"
        timestamptz inventory_released_at "Disposition timestamp"
        boolean provider_ref_verified "Gateway signature verified"
        varchar verification_source "Webhook or Reconciler"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK "References orders.id"
        bigint ticket_tier_id FK "References ticket_tiers.id"
        varchar item_name "Snapshot of tier title"
        integer quantity "Purchased tickets count"
        numeric price "Snapshot unit price"
        numeric total_gross "Line item total"
        timestamptz created_at
        timestamptz updated_at
    }

    ATTENDEES {
        bigint id PK
        varchar short_id UK "Public attendee code"
        varchar public_id UK "Attendee hash"
        bigint order_id FK "References orders.id"
        bigint ticket_tier_id FK "References ticket_tiers.id"
        bigint event_id FK "References events.id"
        varchar first_name "Attendee given name"
        varchar last_name "Attendee family name"
        varchar email "Attendee email"
        varchar status "ACTIVE, CHECKED_IN, CANCELLED"
        varchar barcode "Unique SVG QR Payload"
        timestamptz checked_in_at "Timestamp of gate scan"
        bigint checked_in_by FK "References users.id"
        boolean is_transferred "Transfer flag"
        timestamptz transferred_at "Transfer time"
        varchar previous_barcode "Invalidated old code"
        jsonb barcode_history "Audit trail of transfers"
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    PAYMENT_TRANSACTIONS {
        bigint id PK
        bigint order_id FK "References orders.id"
        varchar transaction_reference UK "vnp_TransactionNo or gateway intent"
        varchar provider "VNPAY, MOMO, STRIPE, FREE"
        varchar provider_txn_ref "TF-ORD-xxx"
        numeric amount "Paid sum in VND"
        varchar currency "VND"
        varchar status "PENDING, SUCCESS, FAILED, REFUNDED"
        varchar gateway_pay_date "Gateway timestamp"
        varchar bank_code "Issuing bank"
        boolean signature_verified "HMAC check status"
        varchar verification_source "AUTHENTICATED_GATEWAY_WEBHOOK"
        jsonb raw_payload "Webhook dump"
        timestamptz created_at
    }

    ESCROW_ACCOUNTS {
        bigint event_id PK,FK "References events.id"
        numeric gross_revenue "Cumulative sales"
        numeric refunded_amount "Cumulative refunds"
        numeric current_balance "Holding balance"
        numeric commission_held "Platform commission"
        varchar payout_status "HOLDING, REQUESTED, RELEASED, DEFICIT_RECOVERY"
        numeric deficit_amount "Shortage owed by organizer"
        timestamptz deficit_occurred_at
        timestamptz updated_at
    }

    ESCROW_DEFICIT_LEDGER {
        bigint id PK
        bigint event_id FK "References events.id"
        bigint order_id FK "References orders.id"
        bigint refund_request_id "Matching refund request"
        numeric refund_amount "Processed refund"
        numeric balance_before "Escrow balance prior"
        numeric balance_after "Escrow balance post (0)"
        numeric shortage_amount "Deficit recorded"
        text reason "Explanation"
        timestamptz created_at
    }

    REFUND_REQUESTS {
        bigint id PK
        bigint order_id FK "References orders.id"
        varchar idempotency_key UK "Unique idempotency hash"
        varchar provider "VNPAY"
        numeric amount "Refund amount"
        varchar status "PROCESSING, REFUND_REQUIRED, SUCCEEDED, FAILED"
        varchar provider_request_id "Sent requestId"
        varchar provider_response_id "Received responseId"
        varchar provider_response_code "Response code e.g. 00"
        text reason "Refund motive"
        varchar worker_lease_id "Lease lock"
        timestamptz lease_expires_at "Lease TTL"
        boolean verified_by_querydr "QueryDR validated"
        varchar transaction_type "Refund transaction type"
        timestamptz created_at
        timestamptz updated_at
    }

    AUDIT_LOGS {
        bigint id PK
        bigint actor_id FK "References users.id"
        varchar actor_email "Actor email at action"
        varchar actor_role "ADMIN, ORGANIZER, ATTENDEE"
        varchar action "USER_SUSPENDED, MASS_REFUND, etc."
        varchar target_type "USER, EVENT, ORDER, REPORT"
        varchar target_id "Identifier of target"
        jsonb old_values "State before"
        jsonb new_values "State after"
        varchar ip_address "Client IP"
        text user_agent "Client UA"
        timestamptz created_at
    }

    REPORTS {
        bigint id PK
        bigint reporter_id FK "References users.id"
        varchar reporter_name "Name snapshot"
        varchar reporter_email "Email snapshot"
        varchar reporter_role "ATTENDEE, ORGANIZER"
        varchar target_type "EVENT, ATTENDEE, USER, SYSTEM"
        varchar target_id "Target ID"
        varchar target_title "Target headline"
        varchar reason "FRAUD, MISLEADING, etc."
        text description "Complaint body"
        varchar status "PENDING, INVESTIGATING, RESOLVED, DISMISSED"
        text admin_notes "Investigation remarks"
        bigint resolved_by FK "References users.id"
        timestamptz resolved_at "Resolution date"
        timestamptz created_at
        timestamptz updated_at
    }

    NEWS_POSTS {
        bigint id PK
        varchar title "Article title"
        text summary "Brief digest"
        text content "Full body"
        varchar category "ANNOUNCEMENT, SCHEDULE, PROMO, GUIDE, GENERAL"
        text cover_image "Cover url"
        bigint event_id FK "References events.id"
        bigint author_id FK "References users.id"
        varchar author_name "Author display name"
        varchar author_role "ORGANIZER, ADMIN"
        integer views_count "Visitor counter"
        boolean is_pinned "Sticky post flag"
        jsonb blocks "Rich text blocks"
        jsonb pdf_attachments "PDF files"
        timestamptz created_at
        timestamptz updated_at
    }

    ANNOUNCEMENTS {
        bigint id PK
        varchar title "Broadcast subject"
        text message "Broadcast message"
        varchar type "GENERAL, SYSTEM, MAINTENANCE, EMERGENCY"
        varchar target_role "ALL, ORGANIZER, ATTENDEE"
        integer recipients_count "Dispatched counter"
        bigint created_by FK "References users.id"
        timestamptz created_at
    }

    NOTIFICATIONS {
        bigint id PK
        bigint user_id FK "References users.id"
        bigint event_id FK "References events.id"
        varchar type "RESTOCK, TICKET_TRANSFERRED, REFUND_ISSUED"
        varchar title "Notification title"
        text message "Content body"
        boolean is_read "Read receipt"
        timestamptz created_at
    }

    SEAT_RESERVATIONS {
        bigint id PK
        bigint event_id FK "References events.id"
        bigint order_id FK "References orders.id"
        varchar seat_key "Seat code e.g. A-12"
        varchar status "LOCKED, CONFIRMED"
        timestamptz expires_at "Seat lock TTL"
        timestamptz created_at
    }

    EVENT_MEDIA_ASSETS {
        bigint id PK
        bigint account_id FK "References accounts.id"
        bigint event_id FK "References events.id"
        varchar bucket "Supabase bucket"
        varchar storage_path UK "Cloud storage path"
        text public_url "CDN access URL"
        varchar media_type "IMAGE, DOCUMENT"
        varchar mime_type "image/webp, application/pdf"
        integer size_bytes "File size"
        timestamptz created_at
        timestamptz updated_at
    }

    EVENT_FAVORITES {
        bigint id PK
        bigint user_id FK "References users.id"
        bigint event_id FK "References events.id"
        timestamptz created_at
    }
```

---

## 2. BẢNG TỔNG HỢP QUAN HỆ & BẬC BẢN SỐ (CARDINALITY & OPTIONALITY MATRIX)

| Bảng Gốc (Parent Entity) | Bảng Tham Chiếu (Child Entity) | Tỷ Lệ Quan Hệ (Cardinality) | Hành Vi Khi Xóa (ON DELETE) | Ý Nghĩa Nghiệp Vụ |
|:---|:---|:---:|:---:|:---|
| `accounts` | `users` | $1 : N$ (Optional) | `SET NULL` | Người dùng thuộc về một tổ chức; khi xóa tổ chức thì người dùng vẫn tồn tại |
| `accounts` | `account_users` | $1 : N$ (Mandatory) | `CASCADE` | Thành viên tổ chức; xóa tổ chức thì xóa các quan hệ tư cách thành viên |
| `accounts` | `organizers` | $1 : N$ (Mandatory) | `CASCADE` | Hồ sơ ban tổ chức công khai; gắn liền với tổ chức vận hành |
| `accounts` | `events` | $1 : N$ (Mandatory) | `CASCADE` | Sự kiện do tổ chức quản lý; xóa tổ chức thì xóa các sự kiện liên quan |
| `events` | `event_settings` | $1 : 1$ (Mandatory) | `CASCADE` | Cấu hình thanh toán và quy định giữ chỗ của sự kiện |
| `events` | `ticket_tiers` | $1 : N$ (Mandatory) | `CASCADE` | Các hạng vé của sự kiện; xóa sự kiện thì xóa toàn bộ hạng vé liên quan |
| `events` | `promo_codes` | $1 : N$ (Mandatory) | `CASCADE` | Mã giảm giá cho sự kiện; xóa sự kiện thì vô hiệu hóa mã |
| `events` | `orders` | $1 : N$ (Mandatory) | `CASCADE` | Đơn hàng mua vé của sự kiện |
| `events` | `escrow_accounts` | $1 : 1$ (Mandatory) | `CASCADE` | Sổ cái ký quỹ theo dõi số dư bán vé của sự kiện |
| `ticket_tiers` | `order_items` | $1 : N$ (Mandatory) | `RESTRICT` | Dòng sản phẩm trong đơn hàng; cấm xóa hạng vé nếu đã phát sinh đơn hàng |
| `ticket_tiers` | `attendees` | $1 : N$ (Mandatory) | `RESTRICT` | Hạng vé được gán trên vé điện tử của người tham dự |
| `orders` | `order_items` | $1 : N$ (Mandatory) | `CASCADE` | Chi tiết sản phẩm trong đơn; xóa đơn thì xóa các dòng chi tiết |
| `orders` | `attendees` | $1 : N$ (Mandatory) | `CASCADE` | Danh sách vé điện tử được phát hành theo đơn hàng |
| `orders` | `payment_transactions` | $1 : N$ (Mandatory) | `CASCADE` | Lịch sử các lần giao dịch qua cổng thanh toán của đơn hàng |
| `orders` | `refund_requests` | $1 : N$ (Mandatory) | `CASCADE` | Các yêu cầu hoàn tiền của đơn hàng |
| `users` | `attendees` (checked_in_by) | $1 : N$ (Optional) | `SET NULL` | Nhân viên soát vé tại cửa; xóa nhân viên thì giữ lại vết thời gian soát vé |
| `users` | `reports` (reporter_id) | $1 : N$ (Optional) | `SET NULL` | Người gửi báo cáo; xóa người dùng thì bảo toàn nội dung báo cáo vi phạm |
| `users` | `reports` (resolved_by) | $1 : N$ (Optional) | `SET NULL` | Quản trị viên xử lý báo cáo; xóa quản trị viên thì giữ lại kết quả xử lý |
| `users` | `audit_logs` (actor_id) | $1 : N$ (Optional) | `SET NULL` | Người thực hiện hành động hệ thống; bảo toàn email và vết kiểm toán |
