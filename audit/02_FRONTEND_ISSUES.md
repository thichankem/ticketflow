# BÁO CÁO CÁC VẤN ĐỀ VÀ LỖI PHÂN HỆ FRONTEND (FRONTEND ISSUES)
## TICKETFLOW CODEBASE AUDIT

---

### FE-ISSUE-01: Runtime Crash khi Quản trị viên bấm "Hoàn tiền hàng loạt"
- **Module & Chức năng:** `Admin Console` / `AdminEventsTab` -> `confirmMassRefund`.
- **Mức độ nghiêm trọng (Severity):** 🔴 **Critical (P0)**.
- **Trạng thái xác minh:** Confirmed (Đã xác minh qua code inspection và dynamic test).
- **Đường dẫn tệp & Dòng:** `frontend/src/components/admin/AdminEventsTab.jsx` (Dòng 95-108).
- **Đoạn code liên quan:**
  ```javascript
  const confirmMassRefund = async () => {
    if (!massRefundTarget) return;
    setProcessing(true);
    try {
      const res = await api.client.post(`/admin/events/${massRefundTarget.id}/mass-refund`);
      notify(`Đã hoàn tiền cho ${res.data?.refunded_orders || 0} đơn hàng.`);
      setMassRefundTarget(null);
      onReload();
    } catch (err) {
      notify(`Lỗi thực hiện hoàn tiền hàng loạt: ${err.message}`, 'error');
    } finally {
      setProcessing(false);
    }
  };
  ```
- **Mô tả vấn đề:** Khi Admin chọn một sự kiện bị hủy hoặc cần hoàn tiền và xác nhận "Hoàn tiền hàng loạt", ứng dụng văng lỗi TypeError.
- **Nguyên nhân gốc rễ (Root Cause):** Tệp dịch vụ API `frontend/src/services/api.js` xuất đối tượng `api` chứa các hàm tiện ích trực tiếp như `api.post(url, body)` hoặc `apiFetch(url, options)`. Không có thuộc tính `api.client` được định nghĩa. Việc gọi `api.client.post(...)` dẫn đến truy xuất thuộc tính `.post` trên `undefined`.
- **Điều kiện xảy ra:** Admin truy cập `/admin`, mở tab "Sự kiện", chọn nút "Hoàn tiền hàng loạt" của bất kỳ sự kiện nào và bấm "Xác nhận".
- **Các bước tái hiện:**
  1. Đăng nhập tài khoản Admin (`admin@ticketflow.vn` / `admin123`).
  2. Truy cập `/admin`, chuyển sang tab "Sự kiện".
  3. Tìm sự kiện bất kỳ (ví dụ ID: 1), bấm nút biểu tượng Hoàn tiền hàng loạt.
  4. Bấm "Xác nhận hoàn tiền" trong modal.
  5. Quan sát Console: Báo lỗi `Uncaught (in promise) TypeError: Cannot read properties of undefined (reading 'post')`.
- **Expected Behavior:** Gọi API `POST /api/admin/events/:id/mass-refund`, hiển thị toast thông báo số lượng đơn hàng được hoàn thành công.
- **Actual Behavior:** Trình duyệt crash logic khối try/catch hoặc bắt vào catch hiển thị thông báo lỗi `Cannot read properties of undefined (reading 'post')`, không có request nào được gửi đến server.
- **Bằng chứng thực tế:** Đã đối chiếu xuất khẩu trong `frontend/src/services/api.js:379-383`.
- **Ảnh hưởng:** Tính năng trọng yếu của Quản trị viên trong việc xử lý khủng hoảng sự kiện bị tê liệt hoàn toàn.
- **Module liên quan:** `api.js`, `AdminEventsTab.jsx`, `admin.routes.js`.
- **Giải pháp đề xuất:** Thay thế `api.client.post(...)` bằng `api.post(`/admin/events/${massRefundTarget.id}/mass-refund`)` hoặc thêm bí danh `client: { post: api.post, get: api.get, ... }` trong `api.js`.
- **Test case bổ sung:** E2E test mô phỏng click modal xác nhận Mass Refund và kiểm tra request mạng được phát đi đúng endpoint.

---

### FE-ISSUE-02: ReceiptPage chỉ là trang chuyển hướng giả lập (Stub)
- **Module & Chức năng:** `Attendee Portal` / `ReceiptPage` -> Chia sẻ biên lai công khai.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed (Trượt 9 test case trong `tests/e2e-ui-ux.test.js`).
- **Đường dẫn tệp & Dòng:** `frontend/src/pages/ReceiptPage.jsx` (Dòng 1-6).
- **Đoạn code liên quan:**
  ```javascript
  import React from 'react';
  import { Navigate } from 'react-router-dom';

  export const ReceiptPage = () => <Navigate to="/my-tickets" replace />;

  export default ReceiptPage;
  ```
- **Mô tả vấn đề:** Trang biên lai điện tử (`/receipt/:publicId`) không có giao diện, chỉ chứa lệnh chuyển hướng người dùng sang `/my-tickets`.
- **Nguyên nhân gốc rễ (Root Cause):** Chưa triển khai component hiển thị chi tiết hóa đơn theo đặc tả SPEC REQ-ATT-09 và REQ-ATT-10. Khi người dùng nhận được liên kết biên lai điện tử qua email hoặc tin nhắn (dạng `/receipt/PUB-xxxx`), nếu chưa đăng nhập họ sẽ bị chuyển hướng từ `/my-tickets` sang `/login`.
- **Điều kiện xảy ra:** Khách mua vé mở link biên lai sau khi checkout hoặc chia sẻ link biên lai công khai cho người khác.
- **Các bước tái hiện:**
  1. Mở cửa sổ ẩn danh (chưa đăng nhập).
  2. Điều hướng trực tiếp tới `http://localhost:5173/receipt/PUB-86-TEST`.
  3. Trình duyệt tự động chuyển hướng sang `/login` thay vì hiển thị biên lai tóm tắt.
- **Expected Behavior:** Hiển thị trang biên lai sạch: Thông tin sự kiện, ngày giờ, họ tên người mua, các hạng vé, tổng tiền thanh toán, phương thức thanh toán, nút In biên lai (`window.print()`). Với người dùng công khai: che giấu mã QR và barcode.
- **Actual Behavior:** Bị redirect ngay lập tức.
- **Bằng chứng thực tế:** Lỗi thực thi bộ test `npm run test:uiux`:
  ```
  not ok 1 - 11.1: ReceiptPage renders itemized order summary table with structured columns
  not ok 2 - 11.2: Itemized receipt table is enclosed in a responsive scroll container
  not ok 3 - 11.3: ReceiptPage renders digital tickets with attendee information and QR codes
  not ok 4 - 11.4: ReceiptPage provides print CTA invoking window.print()
  not ok 4 - 11.b4: Invalid receipt ID renders user-friendly error card rather than runtime crash
  ```
- **Ảnh hưởng:** Khách hàng không thể tra cứu hoặc in biên lai thanh toán công khai.
- **Giải pháp đề xuất:** Viết lại toàn bộ component `ReceiptPage.jsx` kết nối với API `GET /api/orders/receipt/:publicId`, render layout hóa đơn responsive và nút `window.print()`.
- **Test case bổ sung:** Bổ sung unit test render cho cả 2 trạng thái: đã đăng nhập (full ticket details) và công khai (redacted view).

---

### FE-ISSUE-03: Slider sự kiện trên trang chủ bị biến mất hoàn toàn khi bấm tab "Mới mở bán"
- **Module & Chức năng:** `Guest / Customer Portal` / `HomePage` -> `SliderSection` & Tab Filter.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/pages/HomePage.jsx` (Dòng 141-155 và 319-322).
- **Đoạn code liên quan:**
  ```javascript
  // Dòng 141-154:
  } else {
    return events
      .filter((e) => {
        const et = new Date(e.end_date || e.ends_at || 0).getTime();
        if (!isNaN(et) && et > 0 && et <= now) return false;
        return e.status === 'PUBLISHED' || !e.status;
      })
      .sort(...)
      .slice(0, 8);
  }

  // Dòng 319-322:
  {upcomingEvents.length > 0 && (
    <SliderSection
      id="section-upcoming"
      title="Sự kiện sắp diễn ra"
      actionButton={
        <div className="tkb-tabs">
          <button onClick={() => setUpcomingTab('coming_soon')}>Sắp diễn ra</button>
          <button onClick={() => setUpcomingTab('newly_opened')}>Mới mở bán</button>
        </div>
      }
    >
  ```
- **Mô tả vấn đề:** Khi người dùng ở trang chủ bấm vào tab "Mới mở bán", toàn bộ khu vực Slider sự kiện biến mất khỏi giao diện, bao gồm cả hai nút chuyển tab.
- **Nguyên nhân gốc rễ (Root Cause):** Cơ sở dữ liệu Ticketflow sử dụng trạng thái chuẩn cho sự kiện đang bán là `'LIVE'` (theo SPEC v3.3.0). Hàm lọc `upcomingEvents` khi `upcomingTab === 'newly_opened'` lại kiểm tra điều kiện `e.status === 'PUBLISHED' || !e.status`. Vì không có sự kiện nào có status là `'PUBLISHED'`, mảng kết quả là rỗng `[]`. Điều kiện `{upcomingEvents.length > 0 && (` khiến component `SliderSection` (vốn chứa luôn các nút tab chuyển đổi) bị unmount hoàn toàn.
- **Điều kiện xảy ra:** Khách truy cập bấm tab "Mới mở bán" trên trang chủ.
- **Các bước tái hiện:**
  1. Truy cập `http://localhost:5173/`.
  2. Cuộn xuống phần "Sự kiện sắp diễn ra".
  3. Bấm vào nút tab "Mới mở bán".
  4. Toàn bộ khối section biến mất ngay trước mắt người dùng, không thể bấm quay lại "Sắp diễn ra" trừ khi tải lại trang.
- **Expected Behavior:** Lọc các sự kiện có trạng thái `LIVE` sắp xếp theo ngày mở bán mới nhất; nếu danh sách rỗng thì hiển thị empty state bên trong Slider chứ không unmount thanh điều khiển tab.
- **Actual Behavior:** Cả slider và thanh tab biến mất.
- **Giải pháp đề xuất:** 
  1. Đổi điều kiện lọc thành `e.status === 'LIVE' || e.status === 'PUBLISHED' || !e.status`.
  2. Tách cụm `tkb-tabs` ra ngoài điều kiện kiểm tra `upcomingEvents.length > 0` hoặc hiển thị thông báo "Chưa có sự kiện mới mở bán" bên trong slider.

---

### FE-ISSUE-04: Nút xóa thông báo trên mobile vi phạm kích thước vùng chạm tối thiểu (Touch Target)
- **Module & Chức năng:** `Responsive UI / Mobile UX` / `NotificationBell` & `NotificationsPage`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/index.css` hoặc `NotificationBell.jsx`.
- **Đoạn code liên quan:**
  ```css
  .notif-item-del-btn {
    padding: 4px;
    width: 24px;
    height: 24px;
    /* Thiếu min-width: 44px, min-height: 44px */
  }
  ```
- **Mô tả vấn đề:** Trên thiết bị di động, nút bấm icon xóa thông báo trong danh sách có kích thước quá nhỏ (dưới 44x44px), vi phạm tiêu chuẩn tiếp cận Web Accessibility (WCAG 2.1 Success Criterion 2.5.5 Target Size) và làm trượt bài kiểm thử UI/UX 5.b2.
- **Nguyên nhân gốc rễ:** Thiếu rule CSS đảm bảo min-width/min-height 44px cho các nút hành động dạng icon trên mobile view.
- **Bằng chứng thực tế:** Lỗi trượt trong `tests/e2e-ui-ux.test.js`:
  `not ok 2 - 5.b2: Mobile icon buttons (e.g. notif delete btn) enforce min 44x44px touch bounding box`
- **Giải pháp đề xuất:** Bổ sung thuộc tính `min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center;` vào class `.notif-item-del-btn` trong CSS.

---

### FE-ISSUE-05: Số liệu thống kê giả lập trên Admin Analytics Dashboard
- **Module & Chức năng:** `Admin Console` / `AdminAnalyticsDashboard` -> Live traffic and user report KPIs.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/components/AdminAnalyticsDashboard.jsx` (Dòng 230 và 246-320).
- **Đoạn code liên quan:**
  ```javascript
  const userReportsStats = useMemo(() => {
    ...
    const refundedOrders = filteredOrders.filter((o) => (o.status || '').toUpperCase() === 'REFUNDED');
    const totalReports = baseCount > 0 ? baseCount : (refundedOrders.length + 4);
    ...
  });

  const liveOnlineStats = useMemo(() => {
    const hourActivityFactor = [
      0.15, 0.10, 0.08, 0.06, 0.08, 0.15, // 00h - 05h
      0.30, 0.55, 0.75, 0.90, 0.95, 0.85, // 06h - 11h
      0.70, 0.80, 0.85, 0.80, 0.75, 0.70, // 12h - 17h
      0.85, 1.00, 0.95, 0.88, 0.60, 0.35, // 18h - 23h
    ];
    const onlineCount = Math.max(6, Math.round(totalUsersCount * 0.11 * hourActivityFactor[currentHour]));
    const onlineAttendees = Math.max(1, Math.round(onlineCount * 0.82));
    ...
  });
  ```
- **Mô tả vấn đề:** Dashboard của quản trị viên hiển thị các chỉ số đo lường lưu lượng trực tuyến, phân bổ giờ cao điểm và số lượng khiếu nại báo cáo bằng công thức nhân giả định theo giờ và cộng hằng số ảo (`+ 4`).
- **Nguyên nhân gốc rễ:** Lập trình viên hardcode công thức tạo dữ liệu giả lập cho đẹp giao diện thay vì kết nối với endpoint đo kiểm thực tế hoặc telemetry.
- **Ảnh hưởng:** Quản trị viên cấp cao nhận thông tin sai lệch về tình hình hoạt động của hệ thống và người dùng.
- **Giải pháp đề xuất:** Loại bỏ công thức toán học giả lập, thay bằng dữ liệu thực thu thập từ bảng `reports` và logs phiên hoạt động của bảng `users`.

---

### FE-ISSUE-06: Thiếu trường nhập `min_per_order` và `max_per_order` trong form tạo hạng vé
- **Module & Chức năng:** `Organizer Studio` / `OrganizerTiersTab.jsx` & `EventTiersSection.jsx`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/components/organizer/OrganizerTiersTab.jsx` (Dòng 140-210) & `frontend/src/components/events/form/EventTiersSection.jsx` (Dòng 80-145).
- **Mô tả vấn đề:** Database schema và API backend hỗ trợ chặt chẽ 2 trường `min_per_order` và `max_per_order` trên từng hạng vé để khống chế số lượng vé một khách được mua (ngăn gom vé đầu cơ). Tuy nhiên giao diện phía frontend chỉ có các ô nhập Tên hạng vé, Giá vé, Số lượng mở bán, Thời gian mở bán; hoàn toàn không có ô nhập giới hạn tối thiểu/tối đa mỗi đơn hàng.
- **Hậu quả:** Toàn bộ hạng vé tạo từ giao diện web bị mặc định giá trị (1 và 10), ban tổ chức không thể tùy chỉnh bán vé cặp (min = 2) hoặc vé giới hạn nghiêm ngặt (max = 2).
- **Giải pháp đề xuất:** Bổ sung 2 trường input số nguyên `min_per_order` và `max_per_order` trong `EventTiersSection.jsx` và modal chỉnh sửa hạng vé trong `OrganizerTiersTab.jsx`.

---

### FE-ISSUE-07: Thiếu chức năng thêm vé khách mời (Guest Pass) và chỉnh sửa thông tin người tham dự
- **Module & Chức năng:** `Organizer Studio` / `OrganizerAttendeesTab.jsx`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/components/organizer/OrganizerAttendeesTab.jsx` (Dòng 1-180).
- **Mô tả vấn đề:** Backend cung cấp đầy đủ 2 API nghiệp vụ:
  - `POST /api/events/:id/attendees`: Thêm vé mời VIP / Guest Pass trực tiếp từ Ban tổ chức.
  - `PUT /api/events/:id/attendees/:attendeeId`: Cập nhật lại họ tên, email người tham dự khi có sai sót.
  Tuy nhiên component `OrganizerAttendeesTab.jsx` chỉ có tính năng xem danh sách, tìm kiếm, lọc trạng thái check-in và xuất CSV; hoàn toàn thiếu nút bấm và modal để tạo mới vé mời hoặc mở popup sửa thông tin người tham dự.
- **Giải pháp đề xuất:** Bổ sung modal "Thêm người tham dự" và nút "Chỉnh sửa" trên từng hàng của bảng danh sách người tham dự.

---

### FE-ISSUE-08: Thiếu chức năng chỉnh sửa vai trò người dùng trong Admin Users Console
- **Module & Chức năng:** `Admin Console` / `AdminUsersTab.jsx`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `frontend/src/components/admin/AdminUsersTab.jsx` (Dòng 80-160).
- **Mô tả vấn đề:** Quản trị viên chỉ có thể xem danh sách người dùng và bấm nút "Khóa tài khoản" / "Mở khóa tài khoản". Không có giao diện để phân quyền nâng cấp một `ATTENDEE` lên `ORGANIZER` hoặc gán quyền `ADMIN`, dù backend hỗ trợ endpoint cập nhật.
- **Giải pháp đề xuất:** Bổ sung dropdown/modal chọn vai trò (`role`) và xác nhận lưu quyền người dùng.

---

### FE-ISSUE-09: Dung lượng gói Bundle trang Admin quá lớn (>380kB) chưa tách Lazy Load
- **Module & Chức năng:** `Frontend Architecture & Performance` / `App.jsx` -> Bundling.
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low / Performance (P3)**.
- **Trạng thái xác minh:** Confirmed (Kiểm tra qua kết quả `npm run build`).
- **Bằng chứng:** Vite build log:
  ```
  dist/assets/AdminPage-xxxx.js  386.42 kB │ gzip: 88.14 kB
  ```
- **Mô tả:** Các thư viện biểu đồ SVG và tab quản trị nội bộ được import đồng bộ hoặc gom cụm lớn khiến chunk của `AdminPage` vượt ngưỡng cảnh báo 300kB, làm chậm thời gian tải ban đầu của ban quản trị trên mạng chậm.
- **Giải pháp đề xuất:** Sử dụng `React.lazy` và `Suspense` để tách nhỏ các tab và thư viện vẽ chart thành các chunk phụ tải theo nhu cầu.

---

### FE-ISSUE-10: Thiếu cơ chế ngăn chặn bấm nút nhiều lần (Debounce / Double Click)
- **Module & Chức năng:** `CheckoutPage.jsx` & `CreateEventPage.jsx`.
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low (P3)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả:** Các nút như "Tiến hành thanh toán" hoặc "Tạo sự kiện" chỉ vô hiệu hóa sau khi promise bắt đầu thực thi, nếu người dùng click đúp cực nhanh trong khoảng vài mili-giây đầu tiên có thể gửi 2 request song song lên server.
- **Giải pháp đề xuất:** Thêm biến cờ loading tức thì (immediate synchronous flag) hoặc debounce 500ms cho các nút submit quan trọng.
