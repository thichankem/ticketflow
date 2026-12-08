# BÁO CÁO CÁC VẤN ĐỀ TÍCH HỢP API & CONTRACT (API INTEGRATION ISSUES)
## TICKETFLOW CODEBASE AUDIT

---

### API-ISSUE-01: Sai lệch cấu trúc gọi hàm API Client giữa Frontend và Backend
- **Endpoint liên quan:** `POST /api/admin/events/:id/mass-refund`.
- **Mức độ nghiêm trọng (Severity):** 🔴 **Critical (P0)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `frontend/src/components/admin/AdminEventsTab.jsx:99` đối chiếu `frontend/src/services/api.js`.
- **Mô tả:** Trong component `AdminEventsTab.jsx`, code gọi hàm `api.client.post(...)`. Tuy nhiên đối tượng `api` trong `api.js` là một object phẳng, không có namespace `.client`. Điều này khiến request không bao giờ được gửi đi và làm crash giao diện người dùng.
- **Root Cause:** Nhầm lẫn giữa quy ước gọi API của thư viện Axios (vốn thường gán `api.client = axios.create(...)`) và Native Fetch Wrapper hiện tại của Ticketflow.
- **Giải pháp:** Đồng nhất cách gọi `api.post(...)` hoặc bổ sung thuộc tính `client` ủy quyền vào `api.js`.

---

### API-ISSUE-02: Endpoint tra cứu biên lai công khai chưa được tích hợp vào giao diện
- **Endpoint liên quan:** `GET /api/orders/receipt/:publicId`.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `backend/src/routes/orders.routes.js:35` đối chiếu `frontend/src/pages/ReceiptPage.jsx`.
- **Mô tả:** Backend đã triển khai hoàn chỉnh endpoint `GET /api/orders/receipt/:publicId` với cơ chế bảo mật phân quyền nghiêm ngặt:
  - Nếu là khách vãng lai: Trả về tóm tắt đơn hàng, họ tên người mua, tên sự kiện, số tiền đã trả, ẩn toàn bộ mã QR và mã vạch vé (`ticket_code: null`, `barcode: null`).
  - Nếu là chủ đơn hàng hoặc Admin: Trả về đầy đủ mã QR và chi tiết vé.
  Tuy nhiên, phía frontend `ReceiptPage.jsx` lại không gọi endpoint này mà chuyển hướng thẳng sang `/my-tickets`.
- **Hậu quả:** Làm lãng phí endpoint bảo mật đã xây dựng và phá vỡ quy trình chia sẻ biên lai cho người khác xem.
- **Giải pháp:** Tích hợp `apiFetch(`/orders/receipt/${publicId}`)` vào `ReceiptPage.jsx` để hiển thị dữ liệu trả về từ backend.

---

### API-ISSUE-03: Không nhất quán cấu trúc Response Envelope giữa các Controller
- **Endpoint liên quan:** Toàn bộ API Controller.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:**
  - Nhóm `events.controller.js` trả về cấu trúc dạng: `{ success: true, data: [...] }`.
  - Nhóm `orders.controller.js` và `admin.controller.js` trả về mảng trực tiếp `[...]` hoặc `{ orders: [...], pagination: {...} }`.
  - Nhóm `auth.controller.js` trả về `{ user: {...}, token: "..." }`.
- **Hậu quả:** Phía frontend phải liên tục kiểm tra kiểu dữ liệu:
  `const list = res.data?.data || res.data || res || [];`
  gây code rườm rà, dễ phát sinh lỗi `Cannot read properties of undefined` khi một endpoint thay đổi định dạng.
- **Giải pháp:** Áp dụng một Response Interceptor chuẩn hóa dạng:
  ```json
  {
    "success": true,
    "data": { ... },
    "error": null,
    "meta": { "timestamp": "...", "page": 1 }
  }
  ```

---

### API-ISSUE-04: Thiếu giao diện kết nối API quản lý người tham dự của Ban tổ chức
- **Endpoint liên quan:**
  - `POST /api/events/:id/attendees`: Thêm vé mời VIP.
  - `PUT /api/events/:id/attendees/:attendeeId`: Cập nhật thông tin vé người tham dự.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Vị trí tệp:** `frontend/src/components/organizer/OrganizerAttendeesTab.jsx` đối chiếu `backend/src/routes/events.routes.js:45-50`.
- **Mô tả:** Hai endpoint RESTful trên backend hoạt động hoàn toàn chính xác, có kiểm tra quyền sở hữu sự kiện (`account_id`), nhưng không có bất kỳ nút bấm, form hay modal nào trong component `OrganizerAttendeesTab.jsx` gọi tới chúng.
- **Hậu quả:** Ban tổ chức không thể cấp vé thủ công cho khách mời hay sửa lỗi chính tả tên khách trên vé mà phải can thiệp trực tiếp vào database.
- **Giải pháp:** Bổ sung UI form trong tab Người tham dự kết nối với 2 endpoint này.

---

### API-ISSUE-05: Sai lệch mã lỗi HTTP Status Code giữa 400 Bad Request và 404 Not Found
- **Endpoint liên quan:** `GET /api/orders/:id`, `GET /api/events/:id`, `POST /api/promos/validate`.
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low (P3)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:**
  - Trong `orders.service.js:720`, khi đơn hàng không tồn tại, hàm ném lỗi:
    `const err = new Error('Order not found'); err.statusCode = 400; throw err;` (trả về HTTP 400).
  - Trong `events.service.js:150`, khi sự kiện không tồn tại, hàm ném lỗi:
    `const err = new Error('Event not found'); err.statusCode = 404; throw err;` (trả về HTTP 404).
- **Hậu quả:** Frontend không thể dùng mã trạng thái HTTP chuẩn để phân biệt giữa lỗi dữ liệu đầu vào không hợp lệ (400) và tài nguyên không tồn tại (404) để hiển thị trang 404 Not Found phù hợp.
- **Giải pháp:** Chuẩn hóa toàn bộ lỗi tài nguyên không tìm thấy thành HTTP Status 404.

---

### API-ISSUE-06: Thiếu Idempotency-Key Header cho Endpoint Checkout thanh toán
- **Endpoint liên quan:** `POST /api/orders/:id/checkout`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:** Endpoint thanh toán không kiểm tra header `Idempotency-Key`. Nếu mạng của khách hàng bị lag hoặc client gửi lại request (retry) trong khi thanh toán đang được xử lý, server có thể xử lý trùng lặp và tạo ra các bản ghi giao dịch thừa.
- **Giải pháp:** Bổ sung middleware kiểm tra `Idempotency-Key` lưu trong Redis/PostgreSQL với TTL 120 giây cho mọi thao tác thanh toán tài chính.
