# BÁO CÁO CÁC VẤN ĐỀ LOGIC NGHIỆP VỤ TICKETFLOW (BUSINESS LOGIC ISSUES)
## TICKETFLOW CODEBASE AUDIT

---

### BL-ISSUE-01: Lỗi nghiệp vụ tính toán thời gian hết hạn mã giảm giá
- **Nghiệp vụ liên quan:** Khởi tạo mã giảm giá & Áp dụng ưu đãi đơn hàng.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed (Gây lỗi trượt E2E Test 3.4).
- **Vị trí tệp:** `backend/src/services/promos.service.js:53-54`.
- **Mô tả nghiệp vụ:** Khi Ban tổ chức tạo mã giảm giá cho sự kiện, nếu không nhập hạn dùng riêng biệt, hệ thống phải đảm bảo mã giảm giá có hiệu lực trong suốt thời gian mở bán vé cho đến khi sự kiện kết thúc.
- **Sai lệch logic thực tế:**
  Mã nguồn đang mặc định `defaultExpiry = ev.start_date`. Nếu sự kiện được tạo với thời gian bắt đầu là thời điểm hiện tại (`start_date = NOW()`), mã giảm giá vừa tạo xong sẽ nhận hạn dùng bằng đúng thời điểm hiện tại. Khi khách đặt vé sau đó 1 giây, hệ thống từ chối áp dụng mã với lý do "Promo code has expired".
- **Hành vi chuẩn:**
  Hạn dùng mặc định của mã giảm giá phải lấy theo `ev.end_date` (ngày kết thúc sự kiện). Trong trường hợp sự kiện không có `end_date` hoặc `end_date` đã qua, hạn dùng phải tự động đặt là 30 ngày kể từ thời điểm tạo (`Date.now() + 30 days`).

---

### BL-ISSUE-02: Vi phạm nguyên tắc 100% thanh toán trực tuyến qua cửa sau thanh toán OFFLINE
- **Nghiệp vụ liên quan:** Checkout đơn hàng & Xuất vé điện tử.
- **Mức độ nghiêm trọng (Severity):** 🔴 **Critical (P0)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/services/orders.service.js:673-681`.
- **Mô tả nghiệp vụ:** Theo `SPEC.md` v3.3.0 (Nguyên tắc số 1): Ticketflow loại bỏ hoàn toàn tiền mặt và thanh toán offline. Mọi giao dịch có phát sinh chi phí bắt buộc phải được thanh toán qua cổng điện tử bảo mật và chỉ được cấp vé sau khi có phản hồi xác nhận hợp lệ từ cổng thanh toán.
- **Sai lệch logic thực tế:**
  Hệ thống vẫn giữ nhánh logic cũ cho phép checkout với `payment_method = 'OFFLINE'` hoặc `'CARD'`, tự động kích hoạt vé điện tử thật ngay lập tức mà không cần bất kỳ sự can thiệp hay thanh toán tiền nào.
- **Khắc phục:** Loại bỏ hoàn toàn phương thức `OFFLINE`, buộc mọi đơn hàng có giá trị tiền > 0 phải qua cổng thanh toán VNPAY/Sandbox trực tuyến.

---

### BL-ISSUE-03: Tàn dư xử lý ghế ngồi (Seating) trong luồng Open Seating
- **Nghiệp vụ liên quan:** Mua vé, Quản lý hạng vé & Check-in.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/services/orders.service.js:698, 710`.
- **Mô tả nghiệp vụ:** Theo đặc tả v3.3.0, Ticketflow đã chuyển dịch 100% sang mô hình Open Seating (vé tự do theo hạng, không chọn vị trí ghế cụ thể) để tối ưu hóa hiệu năng và đơn giản hóa trải nghiệm khách hàng.
- **Sai lệch logic thực tế:**
  Trong hàm tạo attendee của `orders.service.js`, code vẫn cố gắng đọc `const seat = order.seats && order.seats[i] ? order.seats[i] : null;` và lưu vào cột `seat` của bảng `attendees`. Đồng thời bảng `seat_reservations` vẫn tồn tại 6 bản ghi cũ.
- **Khắc phục:** Loại bỏ hoàn toàn trường `seats` khỏi payload đơn hàng và gán `seat = null` nhất quán cho toàn bộ vé theo chuẩn Open Seating.

---

### BL-ISSUE-04: Cơ chế giải phóng vé hết hạn giữ chỗ (Hold Expiration)
- **Nghiệp vụ liên quan:** Giữ chỗ vé (Ticket Reservation Hold) & Quản lý tồn kho.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/routes/cron.routes.js` và `backend/src/services/orders.service.js`.
- **Mô tả nghiệp vụ:** Khách hàng khi chọn vé được giữ chỗ trong vòng 10-15 phút (`reserved_until`). Nếu quá thời gian này mà khách không hoàn tất thanh toán, vé phải tự động được cộng hoàn trả lại vào kho mở bán (`ticket_tiers.remaining_quantity`).
- **Sai lệch logic thực tế:**
  Hiện tại việc giải phóng vé phụ thuộc hoàn toàn vào một cron job nội bộ gọi endpoint `/api/cron/cleanup-holds`. Nếu không có scheduler bên ngoài (như CloudWatch Cron, Vercel Cron hoặc cron linux) kích hoạt endpoint này định kỳ, các đơn hàng quá hạn sẽ ở trạng thái treo `RESERVED`, khiến số vé đó bị đóng băng vô thời hạn và khách hàng khác không thể mua được.
- **Khắc phục:** Bổ sung cơ chế giải phóng bị động (Lazy Expiration): Bất cứ khi nào có yêu cầu lấy thông tin hạng vé hoặc kiểm tra tồn kho, hệ thống tự động quét và giải phóng các đơn hàng hết hạn của sự kiện đó trước khi trả về số lượng vé khả dụng.

---

### BL-ISSUE-05: Kiểm tra điều kiện chính sách hủy vé và hoàn tiền tự động
- **Nghiệp vụ liên quan:** Hủy vé & Hoàn tiền trực tuyến (Customer Self-Service Refund).
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/services/refund.service.js:80-140`.
- **Mô tả nghiệp vụ:** Khách hàng chỉ được phép tự hủy vé và nhận hoàn tiền khi thỏa mãn đồng thời 2 điều kiện:
  1. Số ngày kể từ khi đặt vé $\le$ `max_days_after_purchase` của sự kiện.
  2. Số ngày còn lại trước khi sự kiện diễn ra $\ge$ `min_days_before_event`.
- **Đánh giá logic:** Logic tính toán chênh lệch ngày trong `refund.service.js` sử dụng phép trừ timestamp `(eventDate - now) / (1000 * 60 * 60 * 24)` được làm tròn xuống (`Math.floor`). Điều này có thể dẫn đến việc khách hàng bị từ chối oan uổng nếu thao tác vào buổi sáng của ngày hạn chót.
- **Khắc phục:** Sử dụng phép so sánh ngày lịch chuẩn (Calendar Day comparison) thay vì chỉ lấy số giờ chia cho 24 để đảm bảo quyền lợi công bằng cho người mua vé.

---

### BL-ISSUE-06: Ngăn chặn soát vé một mã vé nhiều lần (Duplicate Check-in Prevention)
- **Nghiệp vụ liên quan:** Soát vé tại cổng sự kiện qua QR Code.
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low (P3) / Verified Good**.
- **Trạng thái xác minh:** Confirmed hoạt động tốt.
- **Vị trí tệp:** `backend/src/services/attendee.service.js:120-160`.
- **Đánh giá logic:** Khi quét một mã vé hợp lệ lần đầu, hệ thống cập nhật `checked_in_at = NOW()` và ghi nhận `checked_in_by`. Khi quét lại cùng mã vé đó lần thứ hai, hệ thống lập tức từ chối và trả về mã lỗi `ALREADY_CHECKED_IN` kèm thời điểm đã vào cổng trước đó. Logic này đáp ứng đầy đủ yêu cầu REQ-ORG-04 của SPEC.
