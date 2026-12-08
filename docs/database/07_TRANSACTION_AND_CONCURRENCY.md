# 07. GIAO DỊCH, ĐỒNG THỜI VÀ CHỐNG DEADLOCK (TRANSACTION AND CONCURRENCY SPECIFICATION)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+ (PgBouncer Transaction Pooling Mode)  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. MÔ HÌNH CÔ LẬP VÀ MÔI TRƯỜNG CONNECTION POOLING

### 1.1. Mức Độ Cô Lập Giao Dịch (Transaction Isolation Level)
Hệ thống TicketFlow vận hành với mức độ cô lập mặc định của PostgreSQL: **`READ COMMITTED`**.
- Mức độ cô lập này kết hợp hoàn hảo với **Khóa bi quan cấp dòng (Row-level Locking - `FOR UPDATE`)** và **Các phép toán cập nhật nguyên tử có điều kiện (Atomic Conditional Updates)**.
- Tránh được hiện tượng Serialization Anomaly (`40001 serialization_failure`) thường gặp ở mức `SERIALIZABLE` khi hàng ngàn người dùng cùng tranh mua chiếc vé cuối cùng, đồng thời tối ưu hóa thời gian giữ kết nối ngắn nhất (sub-50ms).

### 1.2. Tính Tương Thích Tuyệt Đối Với Supabase PgBouncer (Transaction Mode)
Trong kiến trúc Serverless và PgBouncer Transaction Mode (Port 6543):
- Một kết nối vật lý PostgreSQL được tái sử dụng luân phiên cho nhiều client giữa các transaction.
- **Quy tắc bất biến:** Nghiêm cấm sử dụng Named Prepared Statements (ví dụ: `PREPARE stmt_name AS ...`). Mọi câu lệnh SQL qua hàm `query()` và `getClient()` đều được bọc bộ tiền xử lý để strip hoàn toàn tên statement, sử dụng Anonymous Parse Protocol nhằm tránh triệt để lỗi mã `26000: prepared statement does not exist`.

---

## 2. CƠ CHẾ KHÓA KHO VÉ NGUYÊN TỬ (ATOMIC RESERVATION ENGINE)

### 2.1. Phép Toán Cập Nhật Có Điều Kiện Nguyên Tử (Atomic Conditional Update)
Rủi ro lớn nhất của các hệ thống bán vé là **Bán vượt kho (Overselling / Overbooking)** khi nhiều người cùng bấm mua chiếc vé cuối cùng tại cùng một microsecond.

Hệ thống TicketFlow loại bỏ hoàn toàn mô hình hai pha sai lầm `SELECT remaining_quantity -> IF remaining > 0 -> UPDATE` (vốn luôn dính Race Condition). Thay vào đó, hệ thống áp dụng phép toán nguyên tử đơn nhất trực tiếp trên PostgreSQL engine:

```sql
UPDATE ticket_tiers
SET remaining_quantity = remaining_quantity - $1
WHERE id = $2 AND remaining_quantity >= $1
RETURNING id, remaining_quantity;
```

#### Phân Tích Cơ Chế Đảm Bảo Toán Học:
1. PostgreSQL tự động đặt khóa độc quyền (`Exclusive Row Lock`) trên dòng của `ticket_tier_id` tương ứng khi bắt đầu thực thi mệnh đề `UPDATE`.
2. Mệnh đề `WHERE remaining_quantity >= $1` được kiểm tra trực tiếp trên giá trị mới nhất được commit.
3. Nếu còn đủ vé ($N \ge \text{quantity}$), số lượng khả dụng bị trừ ngay lập tức và câu lệnh trả về dòng cập nhật (`rowCount = 1`).
4. Nếu chiếc vé cuối cùng vừa bị giao dịch trước mua mất, mệnh đề `WHERE` trở thành sai, PostgreSQL không cập nhật bất kỳ dòng nào (`rowCount = 0`).
5. Application layer phát hiện `rowCount === 0` và ném ra ngoại lệ `InventoryExhaustedError` (HTTP 409 Conflict), rollback toàn bộ transaction giỏ hàng.
6. **Lớp bảo vệ thứ hai (Database Check Constraint):**
   ```sql
   CONSTRAINT chk_ticket_tiers_remaining_quantity 
   CHECK (remaining_quantity >= 0 AND remaining_quantity <= initial_quantity)
   ```
   Ràng buộc này đóng vai trò chốt chặn cuối cùng ở tầng engine. Ngay cả khi có lỗi lập trình ở tầng ứng dụng, cơ sở dữ liệu cũng sẽ từ chối và báo lỗi mã `23514` nếu số dư âm.

---

## 3. PHÒNG CHỐNG DEADLOCK TRÊN GIỎ HÀNG NHIỀU HẠNG VÉ (DEADLOCK PREVENTION)

### 3.1. Phân Tích Nguy Cơ Deadlock Chu Trình
Giả sử có 2 khách hàng mua giỏ hàng chứa nhiều hạng vé đồng thời:
- **Khách hàng A:** Mua Giỏ `[Hạng Vé 1, Hạng Vé 2]`
- **Khách hàng B:** Mua Giỏ `[Hạng Vé 2, Hạng Vé 1]`

Nếu không kiểm soát thứ tự khóa:
1. Giao dịch A khóa `Hạng Vé 1`, đang chờ khóa `Hạng Vé 2`.
2. Giao dịch B khóa `Hạng Vé 2`, đang chờ khóa `Hạng Vé 1`.
3. Phát sinh chu trình khóa đối nghịch (Cyclic Lock Dependency) $\rightarrow$ PostgreSQL buộc phải kích hoạt cơ chế Deadlock Detector và abort một trong hai giao dịch với lỗi `40P01: deadlock detected`.

### 3.2. Thuật Toán Sắp Xếp Định Danh Khóa Tuyệt Đối (Deterministic Lock Ordering)
Trong hàm `reserveTickets` (`backend/src/config/db.js`), toàn bộ các hạng vé trong giỏ hàng bắt buộc phải được sắp xếp tăng dần theo khóa chính (`ticket_tier_id ASC`) trước khi thực hiện bất kỳ câu lệnh SQL cập nhật nào:

```javascript
// Sort items by ticket_tier_id ascending to prevent database deadlocks
const sortedItems = [...items].sort((a, b) => {
  const idA = Number(a.ticket_tier_id);
  const idB = Number(b.ticket_tier_id);
  if (!isNaN(idA) && !isNaN(idB)) return idA - idB;
  return String(a.ticket_tier_id).localeCompare(String(b.ticket_tier_id));
});
```

Nhờ quy tắc này:
- Cả giao dịch A và giao dịch B đều bắt buộc phải xin khóa `Hạng Vé 1` trước rồi mới xin khóa `Hạng Vé 2`.
- Giao dịch nào tới trước sẽ khóa `Hạng Vé 1`, giao dịch tới sau sẽ phải xếp hàng chờ một cách tuần tự (Serial execution), **hoàn toàn loại bỏ nguy cơ Deadlock chu trình**.

---

## 4. BẢO VỆ TÍNH TOÀN VẸN THANH TOÁN & CHỐNG DUPLICATE PROCESSING

### 4.1. Máy Trạng Thái Đơn Hàng & Khóa Dòng Chặt Chẽ (Pessimistic Order Locking)
Khi cổng thanh toán gửi Webhook thông báo kết quả giao dịch, hệ thống khởi tạo một database transaction và khóa dòng đơn hàng ngay lập tức:

```sql
SELECT id, status, payment_status, total_gross, event_id, reserved_until 
FROM orders 
WHERE id = $1 
FOR UPDATE;
```

#### Xử Lý Các Kịch Bản Rủi Ro:
1. **Webhook gửi trùng lặp (Duplicate Webhook):**
   - Đơn hàng đã ở trạng thái `COMPLETED`. Dưới khóa `FOR UPDATE`, hệ thống phát hiện trạng thái này và trả về kết quả `200 OK: duplicate = true, already_processed = true` mà không thực hiện cộng tiền hay kích hoạt vé lần thứ hai.
2. **Khách hàng thanh toán trễ sau khi đã hết hạn 15 phút (Late Payment Capture):**
   - Đơn hàng đã bị chuyển sang `EXPIRED` hoặc `CANCELLED` và kho vé đã được nhả lại cho người khác.
   - Hệ thống phát hiện `status IN ('CANCELLED', 'EXPIRED')`:
     - Cập nhật đơn hàng: `status = 'EXPIRED_PAYMENT_PENDING_REFUND'`, `payment_status = 'LATE_PAYMENT_CAPTURED'`.
     - Tự động chèn một bản ghi hoàn tiền vào `refund_requests` với trạng thái `REFUND_REQUIRED`.
     - Trả về thông báo tiền đã được ghi nhận và đang tự động hoàn trả lại tài khoản ngân hàng của khách. Tuyệt đối không giao vé để tránh bán vượt kho.
3. **Hai nhân viên soát vé quét cùng một vé tại 2 cổng (Concurrent Check-in Race):**
   - Sử dụng Atomic CAS:
     ```sql
     UPDATE attendees
     SET status = 'CHECKED_IN', checked_in_at = NOW(), checked_in_by = $1, updated_at = NOW()
     WHERE id = $2 AND status = 'ACTIVE'
     RETURNING id;
     ```
   - Nhân viên quét trước nhận được `rowCount = 1` $\rightarrow$ Hợp lệ vào cổng.
   - Nhân viên quét sau nhận được `rowCount = 0` $\rightarrow$ Báo động vé đã qua cửa.

---

## 5. BẢO TOÀN SỔ CÁI KÝ QUỸ KHI HOÀN TIỀN THÂM HỤT (ESCROW DEFICIT ACCOUNTING)

Khi sự kiện bị hủy hoặc khách được hoàn tiền, tiền thực tế bắt buộc phải được chuyển về tài khoản ngân hàng của khách. Nếu sự kiện đã được giải ngân trước đó và số dư ký quỹ (`current_balance`) không đủ:
1. Hệ thống **không được phép ROLLBACK** giao dịch hoàn tiền của khách (vì lệnh hoàn tiền đã thành công phía ngân hàng).
2. Hệ thống đưa `current_balance = 0`.
3. Ghi nhận số tiền thiếu hụt vào `escrow_accounts.deficit_amount` và chuyển `payout_status = 'DEFICIT_RECOVERY'`.
4. Ghi nhận một dòng bất biến vào `escrow_deficit_ledger`:
   ```sql
   INSERT INTO escrow_deficit_ledger (
     event_id, order_id, refund_request_id, refund_amount, balance_before, balance_after, shortage_amount, reason, created_at
   ) VALUES ($1, $2, $3, $4, $5, 0, $6, $7, NOW());
   ```
5. Đảm bảo toàn vẹn toán học:
   $$\text{Tiền đã hoàn} = \text{Số dư trước} + \text{Thâm hụt ghi nợ}$$

---

## 6. KẾT LUẬN

Kiến trúc giao dịch và xử lý đồng thời của TicketFlow đảm bảo:
- **Tính nguyên tử (Atomicity):** Mọi giỏ hàng hoặc thành công toàn bộ, hoặc rollback toàn bộ.
- **Tính nhất quán (Consistency):** Không thể xuất hiện số lượng vé âm hoặc doanh thu sai lệch.
- **Tính cô lập (Isolation):** Kiểm soát khóa dòng chặt chẽ với `FOR UPDATE` và sắp xếp khóa chống deadlock.
- **Tính bền vững (Durability):** Giao dịch được commit an toàn trên đĩa trước khi trả phản hồi cho cổng thanh toán.
