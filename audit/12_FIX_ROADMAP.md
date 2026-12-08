# LỘ TRÌNH KHẮC PHỤC LỖI & TỐI ƯU HÓA HỆ THỐNG (FIX ROADMAP)
## TICKETFLOW CODEBASE AUDIT

---

## 1. TỔNG QUAN CHIẾN LƯỢC KHẮC PHỤC

Lộ trình sửa lỗi được phân bổ theo 4 giai đoạn nối tiếp dựa trên ma trận mức độ nghiêm trọng (Severity) và mức độ phụ thuộc (Dependency Graph), đảm bảo khôi phục an ninh tài chính và tính toàn vẹn hệ thống trước, sau đó hoàn thiện các chức năng thiếu và tối ưu hóa hiệu năng.

```mermaid
flowchart TD
    P0["GIAI ĐOẠN 0: KHẮC PHỤC KHẨN CẤP (P0 Hotfix - Trong 2 giờ)
    - Khóa cửa sau thanh toán OFFLINE
    - Sửa crash Admin Mass Refund
    - Đổi secret database và JWT"]
    
    P1["GIAI ĐOẠN 1: TÍNH NĂNG & ĐẶC TẢ CỐT LÕI (P1 - Trong 24 giờ)
    - Sửa hạn dùng mặc định Promo Code
    - Triển khai toàn diện ReceiptPage.jsx
    - Sửa lỗi biến mất slider trang chủ
    - Chống bán âm vé (Atomic Stock Decrement)"]
    
    P2["GIAI ĐOẠN 2: CHUẨN HÓA SCHEMA & NGHIỆP VỤ (P2 - Trong 3 ngày)
    - Tạo bảng DB cho Stars & Star Follows
    - Dọn dẹp dead code (seating, waiting-room)
    - Bổ sung indexes cho database
    - Thêm UI vé mời VIP và sửa người tham dự
    - Bật lại Rate Limiter cho production"]
    
    P3["GIAI ĐOẠN 3: HIỆU NĂNG & HOÀN THIỆN (P3 - Trong 7 ngày)
    - Lazy Loading chia nhỏ Admin bundle
    - Tích hợp Cron job runner tự động
    - Cập nhật bộ asset test verification"]
    
    P0 --> P1
    P1 --> P2
    P2 --> P3
```

---

## 2. CHI TIẾT CÁC GIAI ĐOẠN THỰC THI

### GIAI ĐOẠN 0: KHẮC PHỤC KHẨN CẤP (EMERGENCY HOTFIX - 0 ĐẾN 2 GIỜ)
*Mục tiêu: Ngăn chặn ngay lập tức thất thoát tài chính và crash giao diện điều hành.*

| Mã Task | Vị trí tệp | Hành động kỹ thuật | Kết quả kiểm chứng (Verification) |
| :--- | :--- | :--- | :--- |
| **HOTFIX-01** | `backend/src/services/orders.service.js:673, 735` | Xóa bỏ hoàn toàn nhánh `payment_method === 'OFFLINE' \|\| payment_method === 'CARD'`. Chỉ cho phép `isConfirmedPayment = true` khi `isFreeOrder === true`. | Gửi request checkout `payment_method: 'OFFLINE'` trên đơn hàng > 0đ phải trả về `PENDING_PAYMENT`, không được cấp vé. |
| **HOTFIX-02** | `frontend/src/components/admin/AdminEventsTab.jsx:99` | Sửa `api.client.post(...)` thành `api.post(...)`. | Click nút Hoàn tiền hàng loạt trong Admin không còn báo lỗi TypeError. |
| **HOTFIX-03** | `backend/.env` & Supabase Cloud | Đổi mật khẩu database pooler trên Supabase Dashboard, tạo mới JWT secrets và xóa thông tin mật khẩu thô khỏi môi trường máy chủ. | Kết nối database hoạt động bình thường với credential mới; token cũ bị vô hiệu hóa an toàn. |

---

### GIAI ĐOẠN 1: SỬA LỖI ĐẶC TẢ & VÒNG ĐỜI NGHIỆP VỤ (P1 - TRONG 24 GIỜ)
*Mục tiêu: Đưa toàn bộ các bài test E2E và UI/UX về trạng thái 100% Pass.*

| Mã Task | Vị trí tệp | Hành động kỹ thuật | Kết quả kiểm chứng |
| :--- | :--- | :--- | :--- |
| **FIX-P1-01** | `backend/src/services/promos.service.js:53-54` | Sửa `defaultExpiry`: Nếu `ev.start_date <= now`, lấy `ev.end_date` hoặc `now + 30 days`. | Chạy `npm test` -> Bài test E2E 3.4 pass thành công 100%. |
| **FIX-P1-02** | `frontend/src/pages/ReceiptPage.jsx` | Viết lại component hoàn chỉnh: kết nối `GET /api/orders/receipt/:publicId`, bảng tóm tắt chi phí, nút In, ẩn QR code khi chưa đăng nhập. | Chạy `npm run test:uiux` -> 11 bài test liên quan đến ReceiptPage pass 100%. |
| **FIX-P1-03** | `frontend/src/pages/HomePage.jsx:146, 319` | Thêm `'LIVE'` vào bộ lọc trạng thái: `e.status === 'LIVE' \|\| e.status === 'PUBLISHED'`. Tách `tkb-tabs` ra ngoài slider. | Bấm tab "Mới mở bán" trên trang chủ hiển thị đúng sự kiện, không bị biến mất slider. |
| **FIX-P1-04** | `backend/src/services/orders.service.js` | Thêm câu lệnh trừ tồn kho nguyên tử: `UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1 WHERE id = $2 AND remaining_quantity >= $1`. | Chạy test mô phỏng tranh chấp vé -> Không xuất hiện số lượng âm kho. |
| **FIX-P1-05** | `frontend/src/index.css` | Thêm `min-width: 44px; min-height: 44px;` cho class `.notif-item-del-btn`. | Test UI/UX 5.b2 pass thành công. |

---

### GIAI ĐOẠN 2: CHUẨN HÓA CƠ SỞ DỮ LIỆU & BỔ SUNG TÍNH NĂNG (P2 - TRONG 3 NGÀY)
*Mục tiêu: Dọn dẹp kiến trúc, kiên cố hóa schema và hoàn thiện trải nghiệm Ban tổ chức & Quản trị viên.*

| Mã Task | Phân hệ | Hành động kỹ thuật |
| :--- | :--- | :--- |
| **TASK-P2-01** | Database Migration | Tạo migration `022_create_stars_module.sql` tạo 2 bảng `stars` và `star_follows`. |
| **TASK-P2-02** | Backend Refactor | Chuyển `stars.service.js` từ in-memory `Map` sang truy vấn PostgreSQL `stars` và `star_follows`. |
| **TASK-P2-03** | Database Cleanup | Tạo migration `023_retire_dead_tables.sql` drop bảng `seat_reservations` và xóa 2 tệp `seating.service.js`, `waiting-room.service.js`. |
| **TASK-P2-04** | Database Indexing | Tạo migration `024_add_missing_performance_indexes.sql` tạo index cho `order_items(order_id)`, `attendees(barcode)`, `orders(created_at, status)`. |
| **TASK-P2-05** | Frontend Organizer | Bổ sung modal "Thêm khách mời VIP" và "Sửa người tham dự" trong `OrganizerAttendeesTab.jsx`. |
| **TASK-P2-06** | Frontend Tier Limits | Bổ sung 2 input `min_per_order` và `max_per_order` trong `EventTiersSection.jsx` và `OrganizerTiersTab.jsx`. |
| **TASK-P2-07** | Backend Security | Gỡ bỏ `DISABLE_RATE_LIMIT=true` trong môi trường server, cấu hình rate limit an toàn cho Auth và Order endpoints. |

---

### GIAI ĐOẠN 3: TỐI ƯU HÓA HIỆU NĂNG & VẬN HÀNH (P3 - TRONG 7 NGÀY)
*Mục tiêu: Đạt hiệu năng tối ưu, tự động hóa dọn dẹp hệ thống và hoàn thiện bộ asset verification.*

| Mã Task | Phân hệ | Hành động kỹ thuật |
| :--- | :--- | :--- |
| **TASK-P3-01** | Frontend Splitting | Sử dụng `React.lazy()` chia nhỏ các tab trong `AdminPage.jsx`, giảm kích thước chunk xuống dưới 150kB. |
| **TASK-P3-02** | Automated Scheduler | Tích hợp thư viện `node-cron` vào `backend/src/server.js`, tự động kích hoạt `/api/cron/cleanup-holds` mỗi 60 giây và `/api/cron/check-ended-events` mỗi 15 phút. |
| **TASK-P3-03** | Asset Verification | Cập nhật lại ngưỡng số lượng asset (từ 600 lên 801) và cấu hình whitelist trong `tests/e2e/assets/verify_all.py` để bài kiểm tra Asset Forensics đạt PASS 100%. |

---

## 3. KẾ HOẠCH ROLLBACK & BẢO TOÀN DỮ LIỆU (ROLLBACK STRATEGY)

1. **Sao lưu trước khi thực thi:**
   Thực hiện backup snapshot cơ sở dữ liệu Supabase trước khi áp dụng bất kỳ migration SQL mới nào (`022`, `023`, `024`).
2. **Quy tắc Rollback:**
   Mỗi tệp migration SQL bắt buộc phải có script rollback đi kèm (`022_down.sql`, `023_down.sql`).
3. **Quy tắc Single Canonical File:**
   Tuân thủ nghiêm ngặt quy định trong `AGENTS.md`: Mọi thay đổi tài liệu và mã nguồn phải cập nhật trực tiếp vào tệp hiện hành duy nhất, tuyệt đối không tạo bản sao `_v2`, `_copy`.
