# 01. ĐẶC TẢ YÊU CẦU NGHIỆP VỤ HỆ THỐNG (BUSINESS REQUIREMENTS SPECIFICATION)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Tài liệu căn cứ:** `SPEC.md` v3.3.0, `AUDIT_SPEC_VS_IMPLEMENTATION.md`  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. TỔNG QUAN HỆ THỐNG & CÁC NGUYÊN TẮC BẤT BIẾN

TicketFlow là nền tảng quản trị và phân phối vé sự kiện đa người thuê (Multi-tenant Event Management & Ticketing Engine) hoạt động với kiến trúc cơ sở dữ liệu quan hệ PostgreSQL. Hệ thống được thiết kế chịu tải cao trong các đợt mở bán vé giờ cao điểm (Flash Sales), triệt tiêu hoàn toàn rủi ro bán vượt kho vé (Zero Overselling), hỗ trợ thanh toán trực tuyến 100%, bảo vệ quyền lợi tài chính qua cơ chế sổ cái ký quỹ đa giai đoạn và vận hành phân quyền đa tầng.

### Bảy Nguyên Tắc Thiết Kế Bất Biến (Architectural Invariants)
1. **Thanh toán trực tuyến 100% (Strict Online-Only Payment):** Cấm mọi hình thức thanh toán ngoại tuyến (`OFFLINE`, `CASH`, `PAY_LATER`). Mọi đơn hàng giá trị lớn hơn 0 đồng phải qua trạng thái `PENDING_PAYMENT` và chỉ được chuyển `COMPLETED` khi có xác thực chữ ký số từ Cổng thanh toán (Webhook HMAC-SHA512). Đơn hàng 0 đồng (Free) được hoàn tất tức thì.
2. **Phát hành vé theo Hạng vé (Tier-Based Ticketing & Open Seating):** Hệ thống quản lý vé theo Hạng vé (Standard, VIP, Early Bird, Free, Donation). Hệ thống phần mềm không bắt buộc ma trận số ghế tự động; Ban tổ chức điều phối chỗ ngồi tại địa điểm thực tế (Open Seating), hỗ trợ khóa vị trí tham chiếu khi có nhu cầu.
3. **Khóa kho vé nguyên tử đơn nhất 15 phút (Single Atomic Reservation Engine):** Vé chỉ được trừ trực tiếp và duy nhất tại bước đặt lệnh giữ chỗ thông qua câu lệnh SQL nguyên tử `UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1 WHERE remaining_quantity >= $1`. Đơn hàng có thời gian giữ chỗ nghiêm ngặt 15 phút (`reserved_until`). Nếu hết hạn, tiến trình thu hồi nền sẽ tự động nhả kho vé và kích hoạt thông báo restock.
4. **Mã QR chuẩn Vector SVG độc lập (Pure SVG Vector QR):** Mã vé được tạo thành chuỗi vector SVG độc lập, gắn liền với định danh duy nhất của từng vé (`attendee.barcode`), phòng chống sao chép và gian lận vé vào cửa.
5. **Ký quỹ và Hoàn tiền đa giai đoạn an toàn (Escrow & Multi-stage Refund):** Toàn bộ tiền bán vé được giữ trong sổ cái ký quỹ (`escrow_accounts`). Khi có yêu cầu hoàn tiền, hệ thống thực hiện qua outbox bền vững (`refund_requests`), đồng bộ trực tiếp với cổng thanh toán. Trường hợp hoàn tiền khi sự kiện đã giải ngân, hệ thống ghi nhận thâm hụt vào sổ cái nợ (`escrow_deficit_ledger`) mà không làm gián đoạn luồng thanh toán thực tế của khách hàng.
6. **Bảo mật phân quyền đa tầng RBAC & Cách ly IDOR:** Người dùng được phân quyền chặt chẽ giữa `ATTENDEE`, `ORGANIZER`, `ADMIN`, `SUPERADMIN`. Khách vãng lai mua vé được bảo vệ bằng cơ chế băm bí mật phiên (`session_secret_hash`), ngăn chặn hoàn toàn rủi ro đọc trộm hoặc hủy trộm đơn hàng của người khác (IDOR).
7. **Bảo toàn dữ liệu kiểm toán và Lịch sử tài chính (Immutable Financial & Audit Trail):** Dữ liệu tài chính, trạng thái vé, giao dịch thanh toán và các hành động quản trị tối cao phải có khả năng truy vết và kiểm toán bất biến.

---

## 2. MA TRẬN PHÂN QUYỀN RBAC & VAI TRÒ NGƯỜI DÙNG

Hệ thống hỗ trợ 4 cấp vai trò chính với các ranh giới quyền hạn được thực thi ở cả Application Layer và Database Constraint Layer:

```
[SUPERADMIN] ──(Toàn quyền hệ thống & cấu hình hạ tầng)
     │
     ▼
  [ADMIN] ──────(Kiểm duyệt sự kiện, Quản trị người dùng, Xử lý báo cáo, Đối soát tài chính)
     │
     ▼
[ORGANIZER] ───(Tạo & quản lý sự kiện của mình, Cấu hình hạng vé, Quản lý người tham dự, Xem doanh thu)
     │
     ▼
 [ATTENDEE] ───(Khám phá sự kiện, Đặt vé, Thanh toán, Nhận vé QR, Quản lý hồ sơ, Báo cáo vi phạm)
```

### Bảng Ma Trận Quyền Hạn Thực Thể (CRUD Matrix)

| Miền Nghiệp Vụ | ATTENDEE | ORGANIZER | ADMIN / SUPERADMIN | Ràng Buộc Cơ Sở Dữ Liệu |
|:---|:---:|:---:|:---:|:---|
| **Users & Auth** | Tự quản lý Profile cá nhân, Đổi mật khẩu | Quản lý Profile BTC, Đổi mật khẩu | Toàn quyền xem, Tạo người dùng mới, Đình chỉ / Khôi phục tài khoản | `email UNIQUE`, `role IN ('ATTENDEE','ORGANIZER','ADMIN')` |
| **Events** | Xem sự kiện công khai (`LIVE`) | CRUD sự kiện thuộc `account_id` của mình | Duyệt sự kiện, Tạm dừng (`PAUSED`), Hủy sự kiện khẩn cấp | `status IN ('DRAFT','LIVE','PAUSED','COMPLETED','CANCELLED','ARCHIVED')` |
| **Ticket Tiers** | Xem các hạng vé không bị ẩn (`is_hidden = false`) | CRUD hạng vé thuộc sự kiện của mình | Xem toàn bộ hạng vé, Kiểm toán số lượng tồn kho | `remaining_quantity >= 0 AND <= initial_quantity` |
| **Orders** | Tạo đơn hàng, Thanh toán, Xem đơn của mình qua Token/Session | Xem danh sách đơn hàng thuộc sự kiện của mình | Xem toàn bộ đơn hàng sàn, Kiểm toán doanh thu | `status`, `payment_status`, `reserved_until` |
| **Attendees / Tickets** | Xem vé QR của mình, Chuyển nhượng vé | Xem danh sách điểm danh, Check-in khách vào cổng | Xem toàn bộ vé, Hỗ trợ đối soát mã barcode | `barcode UNIQUE`, `barcode_history JSONB` |
| **Promo Codes** | Áp dụng mã giảm giá khi đặt vé | CRUD mã giảm giá cho sự kiện của mình | Xem và kiểm toán mã giảm giá toàn sàn | `(event_id, code) UNIQUE`, `order_usage_count <= max_allowed_usages` |
| **Refunds** | Yêu cầu hoàn tiền theo chính sách sự kiện | Duyệt hoặc từ chối yêu cầu hoàn tiền | Kích hoạt mass refund, Can thiệp hoàn tiền đặc biệt | `refund_requests (idempotency_key UNIQUE)` |
| **Escrow & Ledger** | Không có quyền truy cập | Xem số dư ký quỹ sự kiện của mình | Toàn quyền quản trị sổ cái, Giải ngân, Xử lý thâm hụt nợ | `chk_escrow_current_balance`, `escrow_deficit_ledger` |
| **Reports** | Gửi báo cáo vi phạm sự kiện/người dùng | Gửi báo cáo vi phạm khách tham dự/vé giả | Điều tra, Thêm ghi chú, Giải quyết báo cáo (`RESOLVED`) | `status IN ('PENDING','INVESTIGATING','RESOLVED','DISMISSED')` |
| **News Posts** | Xem tin tức công khai | Tạo bài viết thông báo cho sự kiện của mình | Ghim bài viết toàn sàn (`is_pinned`), Xóa bài vi phạm | `news_posts (event_id, author_id)` |
| **Announcements** | Nhận thông báo trong hộp thư | Nhận thông báo trong hộp thư | Phát sóng thông báo tới toàn sàn hoặc nhóm vai trò | `announcements (target_role IN ('ALL','ORGANIZER','ATTENDEE'))` |
| **Audit Logs** | Không có quyền truy cập | Không có quyền truy cập | Tra cứu nhật ký kiểm toán hệ thống bất biến | `audit_logs (actor_id, action, target_type, target_id)` |

---

## 3. CÁC LUỒNG NGHIỆP VỤ CỐT LÕI (CORE BUSINESS WORKFLOWS)

### 3.1. Vòng Đời Đơn Hàng & Khóa Kho Vé 15 Phút
```mermaid
stateDiagram-v2
    [*] --> RESERVED: Khách bấm "Đặt vé" (Atomic reserveTickets -1)
    RESERVED --> PENDING_PAYMENT: Nhập thông tin & Chọn Cổng thanh toán
    RESERVED --> EXPIRED: Quá 15 phút chưa thanh toán (Reclaim worker nhả kho +1)
    RESERVED --> CANCELLED: Khách bấm "Hủy giữ chỗ" (Nhả kho +1)
    
    PENDING_PAYMENT --> COMPLETED: Webhook thanh toán thành công (HMAC verified)
    PENDING_PAYMENT --> EXPIRED: Quá 15 phút chưa thanh toán (Nhả kho +1)
    PENDING_PAYMENT --> EXPIRED_PAYMENT_PENDING_REFUND: Thanh toán trễ sau khi đã hết hạn (Tự động hoàn tiền)
    PENDING_PAYMENT --> CANCELLED: Cổng thanh toán báo giao dịch thất bại / Khách hủy
    
    COMPLETED --> REFUNDED: Khách yêu cầu hoàn tiền hoặc Sự kiện bị hủy (100% mass refund)
    EXPIRED --> [*]
    CANCELLED --> [*]
    REFUNDED --> [*]
```

### 3.2. Cơ Chế Xử Lý Thanh Toán Trễ & Thu Hồi Kho Vé (Late Payment Safety)
- Khi đơn hàng ở trạng thái `RESERVED` hoặc `PENDING_PAYMENT`, hệ thống cấp hạn chót 15 phút (`reserved_until`).
- Nếu hết thời gian này mà khách hàng chưa hoàn tất, worker nền sẽ chuyển trạng thái đơn hàng sang `EXPIRED`, nhả lại vé vào kho khả dụng (`remaining_quantity`) và ghi nhận `inventory_released_at = NOW()`.
- Trường hợp khách hàng thanh toán tại cổng ngân hàng sau khi phiên giữ vé đã hết hạn:
  1. Cổng thanh toán gửi webhook báo thành công (`SUCCESS`).
  2. Hệ thống phát hiện đơn hàng đã `EXPIRED` hoặc `CANCELLED`.
  3. Tuyệt đối không phục hồi đơn hàng (vì vé có thể đã được người khác mua).
  4. Chuyển trạng thái đơn sang `EXPIRED_PAYMENT_PENDING_REFUND`, `payment_status = 'LATE_PAYMENT_CAPTURED'`.
  5. Tự động khởi tạo bản ghi `refund_requests` với trạng thái `REFUND_REQUIRED` để hoàn trả lại 100% tiền cho khách hàng, bảo toàn tính toàn vẹn kho vé.

### 3.3. Quy Trình Hoàn Tiền Đa Giai Đoạn & Sổ Cái Ký Quỹ Thâm Hụt (Escrow Deficit Ledger)
- Toàn bộ tiền thanh toán từ đơn hàng được ghi có (credit) vào `escrow_accounts` của sự kiện:
  $$\text{Doanh thu gộp (Gross)} = \text{Tiền vé} + \text{Phụ phí}$$
  $$\text{Tiền hoa hồng sàn} = \text{Gross} \times \frac{\text{Tỷ lệ hoa hồng (Commission Rate)}}{100}$$
  $$\text{Số dư khả dụng (Current Balance)} = \text{Gross} - \text{Hoa hồng}$$
- Khi Ban tổ chức hủy sự kiện (`CANCELLED`), hệ thống kích hoạt `massRefundEvent`:
  - Lặp qua từng đơn hàng đang `COMPLETED` để kích hoạt hoàn tiền.
  - Vô hiệu hóa mã vé `attendees.status = 'CANCELLED'`.
  - Trừ số dư ký quỹ: `current_balance = current_balance - refund_amount`.
  - Nếu số dư ký quỹ không đủ (ví dụ: đã giải ngân một phần cho Ban tổ chức):
    - Hệ thống chuyển `escrow_accounts.payout_status = 'DEFICIT_RECOVERY'`.
    - Ghi nhận số tiền thiếu hụt vào `escrow_accounts.deficit_amount`.
    - Thêm bản ghi bất biến vào `escrow_deficit_ledger` ghi rõ `order_id`, `refund_amount`, `shortage_amount`, `reason`.
    - Quá trình hoàn tiền tới tài khoản ngân hàng của khách vẫn tiếp tục thành công, chuyển nghĩa vụ nợ sang phía Ban tổ chức.

### 3.4. Điểm Danh Check-in & Chống Gian Lận Vé Vào Cổng
- Mỗi vé điện tử trong bảng `attendees` có một mã `barcode` duy nhất dạng chuỗi vector chuẩn (ví dụ: `TKT-102-5-AB3F9C`).
- Khi nhân viên soát vé quét mã QR tại cổng sự kiện:
  1. Kiểm tra trạng thái vé: Bắt buộc phải là `ACTIVE`.
  2. Nếu vé là `CHECKED_IN`, hệ thống lập tức từ chối và cảnh báo vé đã được sử dụng lúc `checked_in_at` bởi nhân viên `checked_in_by`.
  3. Nếu hợp lệ, chuyển nguyên tử:
     ```sql
     UPDATE attendees
     SET status = 'CHECKED_IN', checked_in_at = NOW(), checked_in_by = $1, updated_at = NOW()
     WHERE id = $2 AND status = 'ACTIVE'
     RETURNING id;
     ```
  4. Nếu câu lệnh trả về 0 dòng (do 2 nhân viên soát vé quét cùng lúc chiếc vé cuối cùng), giao dịch thứ 2 sẽ bị từ chối ngay lập tức.
- Khi người dùng chuyển nhượng vé cho người khác:
  - Mã barcode cũ bị vô hiệu hóa và lưu vào `previous_barcode` cùng `barcode_history`.
  - Sinh mã barcode mới cho người nhận mới, đảm bảo người chuyển nhượng không thể dùng ảnh chụp mã cũ để vào cổng.

---

## 4. QUẢN LÝ DỮ LIỆU TÀI CHÍNH & TIỀN TỆ

1. **Định dạng tiền tệ:** Toàn bộ giá trị tài chính trong hệ thống quy định là Đồng Việt Nam (`VND`).
2. **Kiểu dữ liệu lưu trữ:** Cấm tuyệt đối kiểu số thực dấu phẩy động (`FLOAT`, `DOUBLE PRECISION`, `REAL`). Mọi cột số tiền (`price`, `subtotal`, `discount_amount`, `total_gross`, `total_refunded`, `current_balance`, `deficit_amount`) bắt buộc phải sử dụng kiểu dữ liệu số có độ chính xác cố định:
   `NUMERIC(15, 2)` hoặc `NUMERIC(14, 2)`.
3. **Tính nhất quán của tổng tiền đơn hàng:**
   $$\text{total\_gross} = \text{subtotal} - \text{discount\_amount} + \text{total\_tax} + \text{total\_fee}$$
   Ràng buộc này phải được bảo đảm bằng logic tính toán tại Application Layer kết hợp check constraint tại Database Layer.

---

## 5. KẾT LUẬN YÊU CẦU CHO THIẾT KẾ MỚI

Mô hình cơ sở dữ liệu mới bắt buộc phải:
1. Đảm bảo hỗ trợ 100% các câu truy vấn và quy trình nghiệp vụ nêu trên.
2. Không làm gãy bất kỳ một tính năng frontend hay backend nào đang vận hành.
3. Giải quyết dứt điểm các điểm yếu phát hiện trong kiểm toán tại tài liệu `00_CURRENT_DATABASE_AUDIT.md`.
