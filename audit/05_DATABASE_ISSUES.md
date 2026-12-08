# BÁO CÁO CÁC VẤN ĐỀ CƠ SỞ DỮ LIỆU & SCHEMA (DATABASE ISSUES)
## TICKETFLOW CODEBASE AUDIT

---

### DB-ISSUE-01: Bảng `seat_reservations` bị bỏ hoang gây rác cơ sở dữ liệu
- **Bảng liên quan:** `public.seat_reservations`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Hiện trạng:**
  - Bảng tồn tại trong cơ sở dữ liệu với 6 bản ghi cũ từ thời điểm thử nghiệm chọn số ghế chi tiết.
  - Sau khi dự án chuyển giao toàn diện sang mô hình **Open Seating** (SPEC v3.3.0 REQ-ATT-10 & REQ-ORG-03), không còn bất kỳ dòng code backend nào ghi dữ liệu mới vào bảng này.
  - Tuy nhiên, migration `021_sync_schema_with_codebase.sql` chỉ drop `currency_normalization_audit` và `escrow_payouts` mà bỏ quên bảng `seat_reservations`.
- **Hậu quả:** Gây hiểu lầm cho các kỹ sư mới rằng hệ thống vẫn hỗ trợ chọn ghế, tạo rác cơ sở dữ liệu và lãng phí dung lượng lưu trữ.
- **Giải pháp:** Viết migration `022_retire_seat_reservations.sql` thực hiện `DROP TABLE IF EXISTS "public"."seat_reservations" CASCADE;`.

---

### DB-ISSUE-02: Chưa có bảng lưu trữ `stars` và `star_follows` trong PostgreSQL
- **Bảng liên quan:** Chưa tồn tại (`stars`, `star_follows`).
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:** Toàn bộ tính năng Cổng nghệ sĩ & Ban tổ chức (Stars Directory, theo dõi thời gian thực) theo đặc tả REQ-ATT-15 hiện đang chạy 100% bằng dữ liệu tĩnh trong biến `this.initialStars` và cấu trúc `Map` trong RAM của `stars.service.js`.
- **Hậu quả:** 
  1. Người dùng bấm "Theo dõi" nghệ sĩ thì khi server restart toàn bộ số lượng followers và trạng thái theo dõi bị biến mất.
  2. Không thể thêm nghệ sĩ mới từ giao diện Admin.
  3. Vi phạm nguyên tắc bảo toàn dữ liệu (Data Persistence) của kiến trúc cơ sở dữ liệu quan hệ.
- **Giải pháp:** Tạo migration tạo 2 bảng:
  - `stars`: `id`, `slug`, `name`, `role`, `role_type`, `verified`, `avatar_url`, `cover_url`, `genre`, `bio`, `followers_count`, `created_at`.
  - `star_follows`: `id`, `star_id`, `user_id`, `created_at`, kèm ràng buộc `UNIQUE(star_id, user_id)`.

---

### DB-ISSUE-03: Xung đột giá trị mặc định của cột `orders.payment_status`
- **Bảng liên quan:** `public.orders`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:**
  - Migration gốc `001_initial_schema.sql` định nghĩa:
    `payment_status VARCHAR(30) DEFAULT 'AWAITING_PAYMENT'`.
  - Migration `021_sync_schema_with_codebase.sql` cố gắng chuẩn hóa:
    `UPDATE orders SET payment_status = 'UNPAID' WHERE payment_status IN ('AWAITING_PAYMENT', 'AWAITING_OFFLINE_PAYMENT');`
    nhưng không chạy lệnh `ALTER TABLE orders ALTER COLUMN payment_status SET DEFAULT 'UNPAID';`.
  - Trong runtime, `payment.service.js` và `orders.service.js` lại gán trạng thái lúc chờ là `'PENDING'`.
- **Hậu quả:** Một đơn hàng mới tạo nếu không chỉ định giá trị sẽ nhận `'AWAITING_PAYMENT'`, trong khi các query lọc đơn chờ có thể dùng `'UNPAID'` hoặc `'PENDING'`, dẫn đến việc đơn hàng rơi vào vùng mù (blind spot) không được hiển thị cho khách hàng hoặc hệ thống nhắc nợ/hủy đơn tự động.
- **Giải pháp:** Chạy migration sửa default rõ ràng:
  `ALTER TABLE "public"."orders" ALTER COLUMN payment_status SET DEFAULT 'PENDING';` và chuẩn hóa enum `('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'NO_PAYMENT_REQUIRED')`.

---

### DB-ISSUE-04: Thiếu Index trên các cột khóa ngoại thường xuyên JOIN và lọc
- **Bảng liên quan:** `attendees`, `order_items`, `promo_code_usages`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:** Các bảng sau chưa có index độc lập trên các cột khóa ngoại quan trọng:
  - `order_items(order_id)`: Thường xuyên được truy vấn khi lấy chi tiết đơn hàng (`SELECT * FROM order_items WHERE order_id = $1`).
  - `attendees(barcode)`: Cột mã vạch vé tra cứu khi soát vé check-in tại cổng sự kiện (`SELECT * FROM attendees WHERE barcode = $1`). Dù có unique index nhưng cần đảm bảo index không bị null scanner.
  - `promo_code_usages(promo_code_id, order_id)`: Dùng khi tính tổng số lượt sử dụng mã.
- **Hậu quả:** Khi số lượng đơn hàng và người tham dự tăng lên hàng chục ngàn bản ghi, database phải thực hiện Sequence Scan (quét toàn bộ bảng), làm tăng độ trễ truy vấn và tiêu tốn CPU của database.
- **Giải pháp:** Bổ sung các chỉ mục:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON "public"."order_items"(order_id);
  CREATE INDEX IF NOT EXISTS idx_attendees_barcode ON "public"."attendees"(barcode) WHERE barcode IS NOT NULL;
  CREATE INDEX IF NOT EXISTS idx_promo_usages_code_id ON "public"."promo_code_usages"(promo_code_id);
  ```

---

### DB-ISSUE-05: Nguy cơ bán vượt tồn kho (Overselling) trong kịch bản mở bán vé cao điểm
- **Bảng liên quan:** `public.ticket_tiers`.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:** Trong `orders.service.js`, quy trình giữ chỗ thực hiện qua các bước:
  1. `SELECT remaining_quantity FROM ticket_tiers WHERE id = $1;` (Đọc tồn kho).
  2. So sánh `remaining_quantity >= requestedQuantity`.
  3. Sau đó mới gọi `UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $2 WHERE id = $1;`.
- **Nguyên nhân gốc rễ:** Thiếu khóa dòng `SELECT ... FOR UPDATE` tại bước 1 hoặc thiếu điều kiện kiểm tra an toàn trong câu lệnh UPDATE: `WHERE id = $1 AND remaining_quantity >= $2`.
- **Hậu quả:** Nếu 100 người dùng cùng bấm đặt chiếc vé cuối cùng vào cùng một mili-giây, tất cả các tiến trình đều đọc thấy tồn kho = 1, vượt qua bước kiểm tra số 2, và đồng loạt trừ tồn kho, dẫn đến `remaining_quantity` bị âm và phát hành quá số lượng vé cho phép của khán phòng.
- **Giải pháp:** 
  1. Sử dụng khóa dòng nghiêm ngặt: `SELECT * FROM ticket_tiers WHERE id = $1 FOR UPDATE;` bên trong database transaction.
  2. Hoặc thực hiện atomic decrement:
     ```sql
     UPDATE ticket_tiers 
     SET remaining_quantity = remaining_quantity - $2 
     WHERE id = $1 AND remaining_quantity >= $2 
     RETURNING remaining_quantity;
     ```
     Nếu số dòng trả về = 0, lập tức ném lỗi hết vé.

---

### DB-ISSUE-06: Tồn tại bảng cũ `tickets` song song với `ticket_tiers`
- **Bảng liên quan:** `public.tickets`.
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low (P3)**.
- **Trạng thái xác minh:** Confirmed (Có 132 hàng giống hệt `ticket_tiers`).
- **Mô tả:** Bảng `tickets` là tàn dư từ phiên bản v1, có các cột tương tự `ticket_tiers`. Việc duy trì cả 2 bảng có thể dẫn đến việc cập nhật không đồng bộ nếu có đoạn mã cũ vô tình ghi vào `tickets`.
- **Giải pháp:** Kiểm tra kỹ mã nguồn và DROP bảng `tickets` hoặc thay thế bằng VIEW trỏ vào `ticket_tiers` để đảm bảo an toàn tương thích ngược.
