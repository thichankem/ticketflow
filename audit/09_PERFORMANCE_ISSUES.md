# BÁO CÁO CÁC VẤN ĐỀ HIỆU NĂNG & QUY MÔ (PERFORMANCE & SCALABILITY)
## TICKETFLOW CODEBASE AUDIT

---

### PERF-01: Gói Bundle phân hệ Admin vượt ngưỡng cảnh báo (386kB Chunk)
- **Vị trí:** `frontend/dist/assets/AdminPage-xxxx.js` (Kích thước: 386.42 kB, gzip: 88.14 kB).
- **Mô tả:** Khi chạy `npm run build`, Vite cảnh báo kích thước chunk của trang quản trị `AdminPage` vượt ngưỡng 300kB do gom chung toàn bộ 5 tab quản trị (`AdminEventsTab`, `AdminOrdersTab`, `AdminUsersTab`, `AdminReportsTab`, `AdminAnnouncementsTab`) và các component biểu đồ phức tạp (`AnalyticsKpiCards`, `EventCreationBarChart`, `TrafficDistributionChart`, `UserGrowthAreaChart`) vào một tệp duy nhất.
- **Tác động:** Làm chậm thời gian nạp trang ban đầu của Quản trị viên, đặc biệt khi truy cập từ kết nối mạng di động hoặc thiết bị có cấu hình thấp.
- **Giải pháp:** Sử dụng `React.lazy()` và `Suspense` để chia nhỏ từng tab và từng thư viện biểu đồ thành các chunk phụ, chỉ tải khi người dùng chuyển sang tab tương ứng.

---

### PERF-02: Giới hạn mở rộng quy mô ngang (Horizontal Scaling) do lưu trạng thái trong RAM
- **Vị trí:** `backend/src/services/stars.service.js` (Map `userFollows`) và `backend/src/services/waiting-room.service.js`.
- **Mô tả:** Việc lưu trữ danh sách nghệ sĩ, số lượt theo dõi và phòng chờ trực tiếp trong bộ nhớ RAM của tiến trình Node.js vi phạm nguyên tắc Stateless của ứng dụng đám mây (12-Factor App).
- **Tác động:** Khi hệ thống mở rộng chạy nhiều máy chủ sau Load Balancer hoặc chuyển sang môi trường Container/Serverless:
  - Yêu cầu follow của người dùng rơi vào Server A sẽ không được Server B nhìn thấy.
  - Mỗi lần auto-scale tạo instance mới, dữ liệu bộ nhớ RAM bị phân mảnh.
- **Giải pháp:** Di chuyển toàn bộ dữ liệu trạng thái chia sẻ sang cơ sở dữ liệu PostgreSQL hoặc Redis Cluster dùng chung.

---

### PERF-03: Thiếu chỉ mục (Indexes) trên các trường truy vấn tần suất cao
- **Vị trí:** Database schema (`order_items`, `attendees`, `orders`).
- **Mô tả:** Các bảng đơn hàng và vé có tốc độ tăng trưởng bản ghi rất nhanh. Hiện tại bảng `order_items` thiếu index cho cột `order_id`, bảng `orders` thiếu composite index trên `(created_at, status)` để phục vụ việc trích xuất báo cáo doanh thu theo khoảng thời gian.
- **Tác động:** Khi bảng `orders` và `order_items` vượt quá 50,000 bản ghi, các thao tác tải trang lịch sử đơn hàng và dashboard quản trị sẽ bị suy giảm hiệu năng nghiêm trọng do phải quét toàn bảng (Full Table Scan).
- **Giải pháp:** Bổ sung các chỉ mục tối ưu hóa truy vấn:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_orders_created_status ON "public"."orders"(created_at DESC, status);
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON "public"."order_items"(order_id);
  ```

---

### PERF-04: Nguy cơ rò rỉ bộ nhớ (Memory Leak) trong biến Map không có chính sách giải phóng (Eviction)
- **Vị trí:** `backend/src/services/stars.service.js` (Dòng 12: `this.userFollows = new Map()`).
- **Mô tả:** Cấu trúc `userFollows` lưu trữ toàn bộ các cặp `(starId, Set<userId>)`. Nếu người dùng liên tục bấm follow/unfollow hoặc có hàng trăm ngàn lượt tương tác theo thời gian, `Map` này sẽ giữ các tham chiếu trong heap của tiến trình Node.js mà không bao giờ được Garbage Collector thu hồi.
- **Giải pháp:** Không lưu dữ liệu dài hạn trong RAM của tiến trình backend; chuyển đổi sang lưu trữ trong database có phân trang.

---

### PERF-05: Render lại không cần thiết (Unnecessary Re-renders) trên các component trang chủ
- **Vị trí:** `frontend/src/pages/HomePage.jsx` (Dòng 120-165).
- **Mô tả:** Các hàm lọc danh mục sự kiện `musicEvents`, `theaterEvents`, `workshopEvents` chạy mỗi khi component `HomePage` re-render do thay đổi tab `upcomingTab`, mặc dù danh sách `events` đầu vào không hề thay đổi.
- **Giải pháp:** Sử dụng `useMemo` kết hợp dependencies chuẩn xác hoặc tách các khối Slider thành các component độc lập để cô lập phạm vi re-render.
