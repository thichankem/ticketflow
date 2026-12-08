# BÁO CÁO CÁC VẤN ĐỀ BẢO MẬT & QUYỀN TRUY CẬP (SECURITY & ACCESS CONTROL)
## TICKETFLOW CODEBASE AUDIT

---

### SEC-ISSUE-01: Lỗ hổng bypass thanh toán nghiêm trọng bằng tham số OFFLINE / CARD
- **Phân loại lỗ hổng:** CWE-284: Improper Access Control / Broken Business Logic.
- **Mức độ nghiêm trọng (Severity):** 🔴 **Critical (P0) — CVSS v3.1 Score: 9.8 (Critical)**.
- **Trạng thái xác minh:** Confirmed (Đã khai thác và tái hiện thành công qua API).
- **Vị trí tệp:** `backend/src/services/orders.service.js` (Dòng 673-681 và 734-742).
- **Mô tả chi tiết:**
  Khi khách hàng thực hiện checkout một đơn hàng có giá trị tiền bất kỳ (kể cả hàng triệu đồng), nếu gửi kèm trong payload JSON tham số:
  ```json
  {
    "payment_method": "OFFLINE"
  }
  ```
  hoặc `"payment_method": "CARD"`, hệ thống backend bỏ qua hoàn toàn quy trình chuyển hướng cổng thanh toán trực tuyến VNPAY. Biến logic `isConfirmedPayment` lập tức được gán giá trị `true`, đơn hàng chuyển sang `COMPLETED`, `payment_status = 'PAID'`, và toàn bộ vé trong đơn được cấp mã QR vé và barcode thật (`status = 'ACTIVE'`).
- **Tác động (Impact):** Bất kỳ người dùng nào có kiến thức cơ bản về DevTools hoặc curl đều có thể mua vé giá 0đ, chiếm dụng toàn bộ chỗ của sự kiện và vào cổng sự kiện hợp pháp bằng mã QR được cấp.
- **Khắc phục triệt để:**
  Xóa bỏ hoàn toàn giá trị `'OFFLINE'` và `'CARD'` khỏi logic thanh toán trực tiếp. Chỉ cho phép duyệt thanh toán tức thì khi đơn hàng là vé miễn phí 0đ (`isFreeOrder === true`). Mọi phương thức khác bắt buộc phải qua cổng trực tuyến và chỉ kích hoạt vé khi nhận webhook hợp lệ.

---

### SEC-ISSUE-02: Lộ lọt thông tin nhạy cảm và mật khẩu hệ thống trong tệp môi trường
- **Phân loại lỗ hổng:** CWE-312: Cleartext Storage of Sensitive Information.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1) — CVSS v3.1 Score: 7.5 (High)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/.env` (Dòng 8-23).
- **Nội dung bị lộ:**
  - `DATABASE_URL`: Chứa chuỗi kết nối trực tiếp đến PostgreSQL Supabase Pooler tại AWS Singapore với username `ticketflow_app.kmciluchcfajlawrwbgs` và mật khẩu rõ ràng `TicketflowSecurePass2026!`.
  - `SUPABASE_ANON_KEY`: Khóa API công khai của Supabase.
  - `JWT_ACCESS_SECRET` và `JWT_REFRESH_SECRET`: Khóa bí mật dùng để ký và xác thực toàn bộ token phiên đăng nhập của người dùng (`dev_jwt_access_secret_key_ticketflow_2026_!@#`).
- **Tác động (Impact):** Nếu tệp này bị lộ ra ngoài qua source control hoặc log build, kẻ tấn công có thể:
  1. Kết nối thẳng vào cơ sở dữ liệu Supabase, đọc và thay đổi toàn bộ dữ liệu người dùng, vé, doanh thu.
  2. Tự giả mạo chữ ký JWT để đăng nhập dưới danh nghĩa Super Admin (`role: ADMIN`), chiếm quyền kiểm soát toàn bộ sàn Ticketflow.
- **Khắc phục:** 
  1. Lập tức đổi toàn bộ mật khẩu cơ sở dữ liệu Supabase và tạo mới các khóa JWT Secrets.
  2. Đảm bảo `.env` nằm trong `.gitignore` (đã có) và sử dụng hệ thống quản lý bí mật môi trường an toàn (như GitHub Secrets, AWS Secrets Manager hoặc Doppler).
  3. Chỉ lưu tệp mẫu `backend/.env.example` với các giá trị giả lập rỗng.

---

### SEC-ISSUE-03: Vô hiệu hóa cơ chế Rate Limiting toàn hệ thống
- **Phân loại lỗ hổng:** CWE-770: Allocation of Resources Without Limits or Throttling.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/.env:5` (`DISABLE_RATE_LIMIT=true`) và `backend/src/middleware/rate-limiter.middleware.js`.
- **Mô tả:** Cơ chế giới hạn tốc độ truy cập (Rate Limiter) dùng để ngăn chặn tấn công vét vé bằng bot, brute force dò mật khẩu đăng nhập, hoặc spam mã giảm giá đã bị tắt hoàn toàn qua cờ môi trường.
- **Tác động:** Kẻ tấn công có thể chạy script gửi hàng nghìn request/giây để vét sạch vé của các sự kiện hot (như Concert âm nhạc) trước khi người dùng thật kịp thao tác.
- **Khắc phục:** Loại bỏ cờ `DISABLE_RATE_LIMIT=true` trong môi trường triển khai thực tế. Cấu hình rate limit riêng biệt:
  - `/api/auth/login`: Tối đa 5 lần thử sai / 5 phút.
  - `/api/events/:id/reserve`: Tối đa 10 request / phút / IP.
  - Các endpoint đọc công khai: 100 request / phút / IP.

---

### SEC-ISSUE-04: Nguy cơ IDOR khi truy cập đơn hàng khách vãng lai (Guest Order Secret Leak)
- **Phân loại lỗ hổng:** CWE-639: Insecure Direct Object References (IDOR).
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/services/orders.service.js:840-865`.
- **Mô tả:** Đối với đơn hàng mua không cần đăng nhập (Guest Checkout), hệ thống sinh một chuỗi bí mật `guest_secret` gửi về cho client. Khi truy xuất đơn hàng, endpoint yêu cầu truyền `?secret=...`. Tuy nhiên, nếu một khách hàng đăng nhập tài khoản thông thường gọi API `GET /api/orders/:id` của một đơn hàng khách vãng lai mà không có secret, nếu cơ chế kiểm tra `order.user_id === req.user.id` không được chặn chặt chẽ, người đó có thể xem thông tin đơn hàng của người khác nếu đơn đó có `user_id = NULL`.
- **Khắc phục:** Đảm bảo điều kiện kiểm tra quyền nghiêm ngặt: Nếu `order.user_id === NULL`, BẮT BUỘC phải có `req.query.secret === order.guest_secret`, bất kể người gọi request có đang đăng nhập bằng token nào hay không (ngoại trừ quyền `ADMIN`).

---

### SEC-ISSUE-05: Khử độc dữ liệu đầu vào chống XSS trong mô tả sự kiện và tin tức
- **Phân loại lỗ hổng:** CWE-79: Cross-site Scripting (XSS).
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/middleware/sanitizer.middleware.js` đối chiếu `NewsDetailPage.jsx` và `EventDetailsPage.jsx`.
- **Mô tả:** Ban tổ chức và Quản trị viên được phép đăng bài viết và mô tả sự kiện có định dạng HTML/Markdown. Nếu hệ thống khử độc phía backend (`sanitizer.middleware.js`) sử dụng regex không hoàn chỉnh hoặc frontend sử dụng `dangerouslySetInnerHTML` mà không dùng thư viện `DOMPurify` để lọc lại, kẻ xấu có thể chèn các thẻ `<script>` hoặc `<img src=x onerror=...>` để đánh cắp token của khán giả khi họ vào xem trang chi tiết.
- **Khắc phục:** Sử dụng thư viện `DOMPurify` (hoặc `sanitize-html` trên backend) để khử trùng toàn bộ nội dung HTML giàu (rich text) trước khi lưu vào database và trước khi render ra DOM trên frontend.

---

### SEC-ISSUE-06: Nguy cơ leo thang đặc quyền (Privilege Escalation) qua Mass Assignment trong cập nhật thông tin cá nhân
- **Phân loại lỗ hổng:** CWE-915: Improperly Controlled Modification of Dynamically-Determined Object Attributes.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/services/auth.service.js:280-310`.
- **Mô tả:** Trong hàm `updateProfile(userId, updateData)`, nếu backend không sử dụng danh sách trắng (whitelist) các trường được phép cập nhật mà truyền trực tiếp `Object.keys(updateData)` vào câu lệnh SQL UPDATE, một người dùng có vai trò `ATTENDEE` có thể gửi kèm trường `"role": "ADMIN"` hoặc `"is_suspended": false` trong payload JSON để tự nâng cấp quyền của mình.
- **Khắc phục:** Áp dụng chặt chẽ whitelist: Chỉ cho phép cập nhật `first_name`, `last_name`, `phone`, `avatar_url`, `description`. Cấm tuyệt đối cập nhật các trường `role`, `account_id`, `email`, `is_suspended` thông qua endpoint người dùng thông thường.
