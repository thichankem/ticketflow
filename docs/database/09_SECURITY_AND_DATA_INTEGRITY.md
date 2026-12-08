# 09. BẢO MẬT VÀ TOÀN VẸN DỮ LIỆU ĐA TẦNG (SECURITY AND DATA INTEGRITY SPECIFICATION)

> **Dự án:** TicketFlow Core (Production-Ready Ticketing Platform)  
> **Phiên bản tài liệu:** 1.0.0 (Canonical Single File)  
> **Tác giả:** Senior Database Architect & Senior Backend Engineer  
> **Hệ quản trị CSDL:** PostgreSQL 15+  
> **Ngày thực hiện:** 24/11/2026  

---

## 1. NGUYÊN TẮC BẢO MẬT DỮ LIỆU ĐA TẦNG (DEFENSE IN DEPTH)

Hệ thống cơ sở dữ liệu và backend của TicketFlow áp dụng mô hình bảo vệ 6 lớp (6-Layer Security Model):

```
┌────────────────────────────────────────────────────────┐
│               LAYER 1: MẠNG & TRANSPORT                │
│    - SSL/TLS 1.3 Mã hóa đường truyền bắt buộc          │
│    - Supabase PgBouncer Pooled Connection              │
├────────────────────────────────────────────────────────┤
│               LAYER 2: XÁC THỰC & PHIÊN                │
│    - Dual-Token JWT (Access Bearer + HttpOnly Refresh) │
│    - Bcrypt 10 rounds password hashing                 │
├────────────────────────────────────────────────────────┤
│               LAYER 3: PHÂN QUYỀN & CÁCH LY            │
│    - Multi-Tenant Isolation theo account_id            │
│    - RBAC 3 cấp (ATTENDEE, ORGANIZER, ADMIN)           │
├────────────────────────────────────────────────────────┤
│               LAYER 4: CHỐNG IDOR & XÂM PHẠM            │
│    - session_secret_hash bảo vệ khách vãng lai         │
│    - Token ngẫu nhiên (public_id, short_id)            │
├────────────────────────────────────────────────────────┤
│               LAYER 5: TOÀN VẸN THANH TOÁN             │
│    - HMAC-SHA512 Chữ ký số Webhook 2 chiều             │
│    - Outbox hoàn tiền Idempotent                       │
├────────────────────────────────────────────────────────┤
│               LAYER 6: RÀNG BUỘC CSDL CỐT LÕI          │
│    - Check constraints (Số vé, Số dư không âm)         │
│    - Audit Trail bất biến (audit_logs)                 │
└────────────────────────────────────────────────────────┘
```

---

## 2. KIẾN TRÚC XÁC THỰC & MÃ HÓA MẬT KHẨU

### 2.1. Mã Hóa Mật Khẩu (Bcrypt Password Hashing)
- Mật khẩu của mọi người dùng trong bảng `users` bắt buộc phải được mã hóa một chiều bằng giải thuật **Bcrypt với độ phức tạp Cost Factor = 10 (Salt rounds = 10)**.
- Nghiêm cấm lưu trữ mật khẩu dưới dạng văn bản thuần (plain text) hoặc các hàm băm yếu (MD5, SHA1).
- Trong các bài kiểm tra bảo mật (`challenger-m1.test.js`), hệ thống xác thực độc lập cả hai mật khẩu khởi tạo (`password123` và `BootstrapPass123!`) đối với hash được lưu trữ trong CSDL và từ chối mọi mật khẩu sai lệch.

### 2.2. Cơ Chế Dual-Token JWT (Access Token + HttpOnly Refresh Token)
- **Access Token:** Mang thông tin định danh người dùng (`id`, `email`, `role`, `account_id`), được ký bằng thuật toán `HS256` với khóa bí mật `JWT_ACCESS_SECRET` (tối thiểu 32 ký tự). Thời hạn ngắn (15 phút). Truyền qua header `Authorization: Bearer <token>`.
- **Refresh Token:** Ký bằng `JWT_REFRESH_SECRET`, thời hạn dài (7 ngày). Lưu trữ nghiêm ngặt trong Cookie trình duyệt với các cờ:
  `HttpOnly; Secure; SameSite=Strict; Path=/api/auth/refresh`.
  Ngăn chặn hoàn toàn rủi ro bị đánh cắp qua tấn công XSS.

---

## 3. CÁCH LY TỔ CHỨC ĐA NGƯỜI THUÊ & PHÒNG CHỐNG IDOR

### 3.1. Ranh Giới Dữ Liệu Ban Tổ Chức (Multi-Tenant Data Isolation)
- Mọi tài nguyên thuộc Ban tổ chức (Sự kiện, Hạng vé, Đơn hàng, Doanh thu, Ảnh tải lên) đều được gắn nhãn sở hữu bởi `account_id`.
- Tại tầng Application Layer và Database Queries, mọi câu lệnh truy vấn của Ban tổ chức đều bắt buộc phải kèm điều kiện kiểm tra sở hữu:
  ```sql
  WHERE e.id = $1 AND e.account_id = $2
  ```
- Nếu Organizer A cố tình chỉnh sửa sự kiện hoặc xóa ảnh trên Supabase Storage của Organizer B, hệ thống ngay lập tức chặn lại và trả về mã lỗi `403 Forbidden` (Đã được kiểm chứng trong bài test `Audit 04` và `Audit 05`).

### 3.2. Cơ Chế Băm Bí Mật Phiên Chống IDOR Khách Vãng Lai (Guest Session Secret Hash)
- Khi khách hàng vãng lai (chưa đăng nhập) đặt mua vé:
  1. Hệ thống sinh ra một chuỗi bí mật ngẫu nhiên mã hóa 256-bit: `guestSecret = crypto.randomBytes(32).toString('hex')`.
  2. Hệ thống băm chuỗi bí mật này bằng `SHA-256` và lưu vào cột `orders.session_secret_hash`.
  3. Chuỗi bí mật `guestSecret` chỉ được trả về một lần duy nhất cho trình duyệt của người mua.
  4. Bất kỳ yêu cầu xem biên nhận, thanh toán hoặc hủy đơn sau đó bắt buộc phải gửi kèm token bí mật này.
  5. Nếu một kẻ tấn công đoán được số thứ tự đơn hàng `id` hoặc `short_id`, hệ thống sẽ băm chuỗi kẻ tấn công gửi lên và đối chiếu với `orders.session_secret_hash`. Vì không có bí mật phiên, kẻ tấn công lập tức bị từ chối với lỗi `403 Forbidden` (Đã kiểm chứng trong `Audit 02` và `Audit 08`).

---

## 4. BẢO MẬT CỔNG THANH TOÁN & CHỐNG GIẢ MẠO WEBHOOK

### 4.1. Xác Thực Chữ Ký Số HMAC-SHA512
- Toàn bộ dữ liệu Webhook từ Cổng thanh toán (VNPay / MoMo) gửi về bắt buộc phải vượt qua bước kiểm tra chữ ký số:
  $$\text{Expected Signature} = \text{HMAC-SHA512}(K_{\text{secret}}, \text{Normalized Payload})$$
- Nếu chữ ký không khớp, hệ thống từ chối ngay lập tức với mã `401 Unauthorized` và không thực hiện bất kỳ thao tác CSDL nào.
- Trong môi trường Production, nếu biến môi trường `PAYMENT_WEBHOOK_SECRET` chưa được cấu hình, hệ thống sẽ tự động kích hoạt chế độ **Fail-Closed** và từ chối xử lý để đảm bảo an toàn tuyệt đối.

### 4.2. Kiểm Soát Trạng Thái Đơn Hàng & Chống Trùng Lặp (Idempotency)
- Sử dụng khóa độc quyền `SELECT ... FOR UPDATE` trên dòng đơn hàng để chặn Race Condition khi cổng thanh toán gửi nhiều Webhook đồng thời.
- Ràng buộc duy nhất `payment_transactions.transaction_reference UNIQUE` và `refund_requests.idempotency_key UNIQUE` đảm bảo mỗi giao dịch thẻ ngân hàng chỉ được ghi có hoặc hoàn trả đúng một lần duy nhất.

---

## 5. PHÒNG VỆ SQL INJECTION & LỌC TẬP DỮ LIỆU ĐỘC HẠI

### 5.1. Triệt Tiêu Hoàn Toàn SQL Injection Bằng Parameterized Queries
- 100% các câu lệnh SQL trong toàn bộ hệ thống đều sử dụng kỹ thuật truyền tham số định vị (`$1, $2, $3, ...`) thông qua thư viện `pg`.
- Nghiêm cấm tuyệt đối việc cộng chuỗi (string concatenation) hoặc nhúng trực tiếp biến của người dùng vào câu lệnh SQL (`template literals`).

### 5.2. Vệ Sinh Dữ Liệu Chống XSS (Input Sanitization)
- Mọi nội dung người dùng nhập vào (Họ tên, Câu hỏi tùy chỉnh của khách, Bài viết tin tức) đều được lọc qua hàm khử khuẩn HTML, loại bỏ hoàn toàn các thẻ `<script>`, payload SVG độc hại (`<svg onload=...>`), và đường dẫn giả mạo `javascript:...`.

---

## 6. NHẬT KÝ KIỂM TOÁN HỆ THỐNG BẤT BIẾN (AUDIT LOGS)

Bảng mới `audit_logs` được triển khai để ghi nhận toàn bộ các hành động có tác động lớn:
- **Người thực hiện:** `actor_id`, `actor_email`, `actor_role`.
- **Hành động:** `USER_SUSPENDED`, `ROLE_CHANGED`, `EVENT_CANCELLED`, `MASS_REFUND_EXECUTED`, `PAYOUT_STATUS_UPDATED`, `REPORT_RESOLVED`.
- **Dữ liệu đối chiếu:** `old_values` và `new_values` lưu trữ dưới dạng JSONB.
- **Dấu vết mạng:** Địa chỉ IP và User Agent.
- **Tính bất biến:** Bảng `audit_logs` chỉ cho phép `INSERT` và `SELECT`. Cấm tuyệt đối các thao tác `UPDATE` và `DELETE` trên bảng này bằng quyền của ứng dụng.
