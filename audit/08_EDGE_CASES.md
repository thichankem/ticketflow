# BÁO CÁO KIỂM TOÁN CÁC TÌNH HUỐNG BẤT THƯỜNG & BIÊN (EDGE CASES)
## TICKETFLOW CODEBASE AUDIT

---

### EDGE-01: Hai người dùng cùng tranh mua chiếc vé cuối cùng tại một thời điểm
- **Mô tả tình huống:** Hạng vé VIP chỉ còn lại 1 vé duy nhất trong kho (`remaining_quantity = 1`). Người dùng A và Người dùng B cùng bấm nút "Giữ chỗ / Đặt vé" vào cùng một mili-giây.
- **Phân tích hành vi hệ thống:**
  Trong `orders.service.js`, truy vấn đọc tồn kho và câu lệnh trừ tồn kho không sử dụng khóa bi quan `SELECT ... FOR UPDATE` bên trong transaction. Do đó, cả hai tiến trình worker có thể cùng đọc được `remaining_quantity = 1`, đều vượt qua điều kiện kiểm tra tồn kho, và cùng thực hiện trừ số lượng.
- **Hậu quả:** Tồn kho bị âm (`remaining_quantity = -1`), cả hai người dùng đều giữ chỗ thành công một chiếc vé không có thực, dẫn đến tình trạng bán vượt số lượng (overselling).
- **Khắc phục:** Sử dụng câu lệnh UPDATE có điều kiện khóa nguyên tử:
  ```sql
  UPDATE ticket_tiers
  SET remaining_quantity = remaining_quantity - $1
  WHERE id = $2 AND remaining_quantity >= $1
  RETURNING remaining_quantity;
  ```
  Nếu kết quả trả về không có dòng nào, người đến sau lập tức nhận thông báo vé đã hết.

---

### EDGE-02: Hết hạn giữ chỗ trong khi khách hàng đang nhập OTP thanh toán tại Cổng VNPAY
- **Mô tả tình huống:** Thời gian giữ chỗ là 15 phút. Khách hàng được chuyển hướng sang cổng thanh toán VNPAY vào phút thứ 14. Trong khi khách hàng đang chờ nhận mã OTP từ ngân hàng, thời gian 15 phút kết thúc và Cron Job giải phóng vé đó cho một người mua khác. Sau đó (phút thứ 16), khách hàng nhập OTP thành công và VNPAY gửi Webhook IPN về báo giao dịch thành công.
- **Phân tích hành vi hệ thống:**
  Khi IPN webhook đến `payment.service.js`:
  Nếu đơn hàng đã bị đổi trạng thái sang `CANCELLED` do hết hạn, hàm xử lý webhook sẽ phát hiện đơn hàng không còn ở trạng thái `PENDING_PAYMENT`.
  Nếu không có cơ chế hoàn tiền tự động tức thì (Auto-Refund on Expired), tiền của khách hàng bị cổng thanh toán thu nhưng vé đã bị người khác mua mất, đẩy đơn hàng vào trạng thái mâu thuẫn tài chính.
- **Khắc phục:** Trong webhook handler, nếu đơn hàng đã bị hủy do hết hạn, hệ thống phải kích hoạt ngay lập tức API tự động hoàn tiền (Reverse Transaction) về tài khoản ngân hàng của khách và gửi email/thông báo giải thích rõ sự cố quá hạn giữ chỗ.

---

### EDGE-03: Webhook IPN đến nhiều lần hoặc đến sai thứ tự (Duplicate Webhooks)
- **Mô tả tình huống:** Cổng thanh toán mạng chập chờn gửi lại cùng một thông báo IPN 3 lần liên tiếp cho cùng một mã giao dịch.
- **Phân tích hành vi hệ thống:**
  Trong `payment.service.js`, hệ thống đã kiểm tra:
  `if (order.status === 'COMPLETED') return { status: 'ALREADY_PROCESSED' };`
  nhờ đó ngăn chặn được việc sinh trùng vé hoặc cộng trùng doanh thu. Tính năng này được đánh giá xử lý tốt và an toàn (Idempotent).

---

### EDGE-04: Hai khách hàng cùng sử dụng lượt cuối cùng của một mã giảm giá
- **Mô tả tình huống:** Mã giảm giá `TICKETFLOW2026` chỉ cho phép sử dụng tối đa 10 lượt (`max_allowed_usages = 10`). Lượt thứ 9 đã dùng xong. Khách A và Khách B cùng checkout với mã giảm giá này tại cùng một thời điểm.
- **Phân tích hành vi hệ thống:**
  Việc kiểm tra `order_usage_count < max_allowed_usages` diễn ra trước khi đơn hàng chuyển sang `COMPLETED`. Cả hai đơn hàng đều được tính giảm giá. Khi thanh toán hoàn tất, số lượt dùng tăng lên 11/10.
- **Khắc phục:** Khóa bản ghi mã giảm giá bằng `SELECT * FROM promo_codes WHERE id = $1 FOR UPDATE` trong transaction checkout hoặc tăng số đếm nguyên tử `UPDATE promo_codes SET order_usage_count = order_usage_count + 1 WHERE id = $1 AND order_usage_count < max_allowed_usages`.

---

### EDGE-05: Khách hàng nhập dữ liệu cực lớn, số lượng âm hoặc ký tự đặc biệt
- **Mô tả tình huống:** Kẻ tấn công cố tình gửi payload với số lượng vé âm: `{ "tier_id": 1, "quantity": -5 }` hoặc chuỗi tên dài 100,000 ký tự.
- **Phân tích hành vi hệ thống:**
  - Với số lượng âm: `orders.service.js` kiểm tra `if (!quantity || quantity <= 0)` và trả về HTTP 400 hợp lệ.
  - Với độ dài chuỗi: Thiếu validator khống chế độ dài tối đa (max length) của họ tên và ghi chú đơn hàng trong một số endpoint, có thể gây tràn bộ đệm hoặc phình to payload cơ sở dữ liệu.
- **Khắc phục:** Bổ sung schema validator (như Zod hoặc Joi) cho toàn bộ API request body, khống chế:
  - `quantity`: Số nguyên từ 1 đến `max_per_order` của hạng vé.
  - `buyer_name`: Tối đa 100 ký tự.
  - `email`: Định dạng RFC 5322 hợp lệ, tối đa 255 ký tự.

---

### EDGE-06: Mất kết nối mạng ngay sau khi thanh toán thành công tại ngân hàng
- **Mô tả tình huống:** Khách hàng thanh toán thành công tại cổng ngân hàng, nhưng kết nối mạng 4G/Wifi bị đứt trước khi trình duyệt chuyển hướng về trang `http://localhost:5173/checkout/:orderId/success`.
- **Phân tích hành vi hệ thống:**
  Vì Ticketflow sử dụng cơ chế Server-to-Server IPN Webhook độc lập giữa VNPAY và backend Ticketflow, nên dù trình duyệt của khách hàng bị đóng hay mất kết nối, backend vẫn nhận được IPN và hoàn tất đơn hàng sang `COMPLETED`. Khi khách hàng mở lại ứng dụng vào trang "Vé của tôi", vé điện tử vẫn hiển thị đầy đủ. Đây là điểm mạnh trong thiết kế bất đồng bộ của hệ thống.

---

### EDGE-07: Xung đột múi giờ giữa máy chủ (UTC) và người dùng Việt Nam (UTC+7)
- **Mô tả tình huống:** Sự kiện diễn ra lúc 08:00 sáng ngày 25/11 tại Hà Nội (UTC+7). Máy chủ lưu thời gian dưới dạng ISO UTC `2026-11-25T01:00:00.000Z`.
- **Phân tích hành vi hệ thống:**
  Nếu frontend sử dụng các hàm lấy ngày cục bộ `getDate()`, `getHours()` mà không đồng nhất timezone, người dùng ở các múi giờ khác nhau có thể nhìn thấy ngày diễn ra sự kiện bị lệch sang ngày hôm trước hoặc hôm sau.
- **Khắc phục:** Đồng bộ định dạng hiển thị ngày giờ trên toàn bộ frontend sử dụng `Intl.DateTimeFormat` với timezone cố định `timeZone: 'Asia/Ho_Chi_Minh'` theo đặc tả địa phương của thị trường Việt Nam.
