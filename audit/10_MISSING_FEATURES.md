# BÁO CÁO CÁC CHỨC NĂNG THIẾU HOẶC CHƯA HOÀN THIỆN (MISSING FEATURES)
## TICKETFLOW CODEBASE AUDIT (ĐỐI CHIẾU SPEC v3.3.0)

---

### MF-01: Giao diện Trang biên lai điện tử bảo mật (`ReceiptPage.jsx`)
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ATT-09 & REQ-ATT-10.
- **Hiện trạng:** Tệp `frontend/src/pages/ReceiptPage.jsx` chỉ là stub chứa 6 dòng mã chuyển hướng thẳng sang `/my-tickets`.
- **Thành phần còn thiếu:**
  1. Giao diện bảng chi tiết đơn hàng: Mã đơn, tên sự kiện, ngày giờ, địa điểm, các hạng vé, đơn giá, số lượng, giảm giá promo, tổng tiền đã thanh toán.
  2. Nút In biên lai (`window.print()`) kèm style in ấn (CSS `@media print`).
  3. Phân quyền hiển thị 2 chế độ:
     - **Chế độ công khai (`/receipt/:publicId`):** Khách vãng lai xem được tóm tắt thanh toán nhưng bị ẩn hoàn toàn mã vé và mã QR nhằm bảo vệ quyền sử dụng vé.
     - **Chế độ chủ đơn / Admin:** Hiển thị toàn bộ mã vé và mã QR vé điện tử.
  4. Hộp thông báo lỗi thân thiện khi mã biên lai không tồn tại (`404 Receipt Not Found`).

---

### MF-02: Form & Modal cấp vé mời VIP / Khách của Ban tổ chức
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ORG-04 (Attendee Operations).
- **Hiện trạng:** Backend có sẵn API `POST /api/events/:id/attendees`, chấp nhận `ticket_tier_id`, `first_name`, `last_name`, `email` và sinh vé miễn phí cho khách mời. Tuy nhiên trong component `OrganizerAttendeesTab.jsx` không có bất kỳ nút bấm "Thêm khách mời" nào.
- **Thành phần còn thiếu:**
  - Nút bấm `+ Thêm vé mời VIP` trên thanh công cụ của tab Người tham dự.
  - Modal nhập thông tin khách mời: Chọn hạng vé mở bán, nhập họ tên, email, và nút gửi request lên server.

---

### MF-03: Modal chỉnh sửa thông tin người tham dự trong Studio
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ORG-04.
- **Hiện trạng:** Backend hỗ trợ `PUT /api/events/:id/attendees/:attendeeId` để sửa họ tên, email khi khách mua vé bị sai thông tin. Phía giao diện của Ban tổ chức hoàn toàn thiếu nút hành động "Chỉnh sửa" trên từng dòng của danh sách người tham dự.
- **Thành phần còn thiếu:** Nút icon chỉnh sửa trên mỗi hàng và modal popup sửa thông tin người tham dự.

---

### MF-04: Cấu hình giới hạn số lượng vé mỗi đơn hàng (`min_per_order`, `max_per_order`)
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ORG-03 (Tier Inventory Limits).
- **Hiện trạng:** Database có sẵn 2 cột `min_per_order` và `max_per_order` trên bảng `ticket_tiers`. Logic checkout backend có kiểm tra ràng buộc này. Nhưng form tạo sự kiện (`EventTiersSection.jsx`) và form sửa hạng vé (`OrganizerTiersTab.jsx`) chỉ có các trường Tên, Giá, Số lượng, Ngày bán; hoàn toàn thiếu ô nhập giới hạn mua tối thiểu và tối đa.
- **Thành phần còn thiếu:** 2 ô input số nguyên `min_per_order` (mặc định 1) và `max_per_order` (mặc định 10) trong giao diện thêm/sửa hạng vé.

---

### MF-05: Giao diện quản lý và phân quyền người dùng trong Admin Users Console
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ADM-02 (User & Role Management).
- **Hiện trạng:** Quản trị viên chỉ có thể xem danh sách và bấm Khóa/Mở khóa tài khoản. Không có nút hoặc dropdown để thăng cấp tài khoản từ `ATTENDEE` lên `ORGANIZER` hoặc gán quyền `ADMIN`.
- **Thành phần còn thiếu:** Modal/Dropdown chỉnh sửa thông tin người dùng và phân quyền vai trò (`role`).

---

### MF-06: Bảng cơ sở dữ liệu và API quản trị nghệ sĩ (Stars Administration)
- **Đặc tả đối chiếu:** SPEC v3.3.0 — REQ-ATT-15 (Stars & Artists Profile).
- **Hiện trạng:** Dữ liệu nghệ sĩ hoàn toàn hardcoded trong backend service. Quản trị viên không có giao diện nào để thêm mới nghệ sĩ, cập nhật ảnh avatar/cover hoặc quản lý liên kết mạng xã hội của nghệ sĩ.
- **Thành phần còn thiếu:**
  - Bảng cơ sở dữ liệu `stars` và `star_follows`.
  - Bộ API CRUD `/api/admin/stars`.
  - Tab quản trị nghệ sĩ trong bảng điều khiển Admin Console.

---

### MF-07: Bộ kích hoạt lịch tự động (Automated Cron Job Runner)
- **Đặc tả đối chiếu:** SPEC v3.3.0 — System Maintenance & Inventory Release.
- **Hiện trạng:** Hai endpoint giải phóng vé hết hạn `/api/cron/cleanup-holds` và kiểm tra sự kiện kết thúc `/api/cron/check-ended-events` đã có code backend, nhưng hệ thống chưa được cấu hình cơ chế kích hoạt định kỳ (như `node-cron` chạy ngầm trong tiến trình server hoặc script cron bên ngoài).
- **Thành phần còn thiếu:** Module `node-cron` chạy ngầm kích hoạt tác vụ quét dọn mỗi 60 giây trong `backend/src/server.js`.
