# BÁO CÁO KIỂM TOÁN HỆ THỐNG TOÀN DIỆN (FULL PROJECT LOGIC AUDIT)
## TICKETFLOW CORE SYSTEM (SPEC v3.3.0)

**Ngày thực hiện:** 24/11/2026  
**Vai trò kiểm toán:** Senior Software Architect, Senior QA Engineer, Lead Security Engineer  
**Phạm vi:** 100% Codebase (Frontend, Backend, Database, Security, Business Logic, Edge Cases, Performance)

---

## 1. TỔNG QUAN KIẾM TOÁN & KIẾN TRÚC HỆ THỐNG

Dự án **Ticketflow** là nền tảng quản trị và phân phối vé sự kiện trực tuyến đa vai trò (Attendee / Organizer / Admin / Super Admin), được xây dựng trên kiến trúc phân lớp:
- **Frontend:** React 18 + Vite (SPA), React Router v6, Tailwind CSS/Vanilla CSS, Context API (`AuthContext`, `LanguageContext`, `ThemeContext`, `CartContext`, `NotificationContext`).
- **Backend:** Node.js v20+ Express REST API (ES Modules), phân tầng Controller - Service - Repository/Database Query.
- **Database:** PostgreSQL (Supabase Pooler), quản lý schema qua 21 tệp SQL migration tuần tự.
- **Tài liệu đặc tả chuẩn:** `SPEC.md` (Phiên bản v3.3.0 Master Canonical Specification).

Cuộc kiểm toán này được thực hiện độc lập, không xâm lấn (Audit-Only / Non-Destructive Testing), kết hợp cả **Phân tích tĩnh (Static Code Analysis)** trên 100% tệp nguồn và **Kiểm thử động (Dynamic Test Execution & Forensics)** trên runtime thực tế.

---

## 2. BẢNG TỔNG HỢP KẾT QUẢ KIỂM THỬ ĐỘNG (TEST SCORECARD)

| Bộ kiểm thử (Test Suite) | Lệnh thực thi | Tổng số test | Đạt (Passed) | Thất bại (Failed) | Tỷ lệ đạt (%) | Thời gian chạy |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Frontend Production Build** | `npm run build` | 231 modules | 231 | 0 | **100%** | 3.20s |
| **Backend Unit & Integration** | `npm --prefix backend test` | 137 tests | 137 | 0 | **100%** | ~103s |
| **System E2E Lifecycle** | `npm test` (`node tests/run-e2e.js`) | 155 tests | 154 | 1 | **99.35%** | 89.60s |
| **UI/UX & Behavioral E2E** | `npm run test:uiux` | 230 tests | 218 | 12 | **94.78%** | 10.45s |
| **Asset Deliverables & Forensics** | `python tests/e2e/assets/verify_all.py` | 4 Tiers | Tier 2, 3 | Tier 1, 4 | **50%** | 1.58s |

---

## 3. TÓM TẮT CÁC PHÁT HIỆN NGHIÊM TRỌNG (KEY CRITICAL FINDINGS)

### 🔴 P0 - Lỗ hổng bỏ qua thanh toán (Payment Method Bypass)
- **Vị trí:** `backend/src/services/orders.service.js` (Dòng 673-681 và 734-742).
- **Vấn đề:** Khi gọi API checkout đơn hàng (`POST /api/orders/:id/checkout`) với `payment_method = 'OFFLINE'` hoặc `'CARD'`, hệ thống kiểm tra logic `isConfirmedPayment` trả về `true`. Đơn hàng ngay lập tức được cập nhật sang trạng thái `COMPLETED` và `payment_status = 'PAID'` mà không thông qua bất kỳ cổng thanh toán nào.
- **Hậu quả:** Khách hàng có thể lấy vé thật có mã vạch/mã QR hoạt động đầy đủ (`ACTIVE`) với số tiền 0 đồng thực chi, vi phạm nghiêm trọng Nguyên tắc 1 của SPEC v3.3.0 (Strict Online-Only Payment 100%).

### 🔴 P0 - Crash giao diện Admin khi hoàn tiền hàng loạt (Runtime Error)
- **Vị trí:** `frontend/src/components/admin/AdminEventsTab.jsx` (Dòng 99).
- **Vấn đề:** Hàm `confirmMassRefund` gọi `api.client.post(...)`. Tuy nhiên, trong tệp dịch vụ HTTP `frontend/src/services/api.js`, đối tượng `api.client` hoàn toàn không tồn tại (chỉ có `api.post` hoặc `apiFetch`).
- **Hậu quả:** Khi Admin nhấn nút "Hoàn tiền hàng loạt" trong giao diện Quản trị sự kiện, trình duyệt văng lỗi runtime không xử lý: `TypeError: Cannot read properties of undefined (reading 'post')`.

### 🟠 P1 - Lỗi hết hạn sớm mã giảm giá (Promo Code Immediate Expiry)
- **Vị trí:** `backend/src/services/promos.service.js` (Dòng 53-54) kết hợp `orders.service.js` (Dòng 275).
- **Vấn đề:** Khi tạo sự kiện không chỉ định ngày tương lai cụ thể, `ev.start_date` mặc định là thời điểm hiện tại `NOW()`. Khi tạo mã giảm giá không truyền hạn dùng, `defaultExpiry` nhận giá trị `ev.start_date`. Khi khách hàng đặt vé chỉ sau đó vài giây, điều kiện `pRow.expiry_date < now` bị thỏa mãn, ném lỗi `400 Promo code has expired`.
- **Hậu quả:** Gây thất bại bài kiểm thử E2E 3.4 và làm tê liệt tính năng khuyến mãi cho các sự kiện mới tạo.

### 🟠 P1 - Trang biên lai chỉ là trang chuyển hướng giả lập (Stub ReceiptPage)
- **Vị trí:** `frontend/src/pages/ReceiptPage.jsx` (Dòng 4).
- **Vấn đề:** Tệp chỉ chứa duy nhất một dòng `export const ReceiptPage = () => <Navigate to="/my-tickets" replace />;`.
- **Hậu quả:** Khách hàng và người dùng vãng lai truy cập liên kết biên lai công khai `/receipt/:publicId` bị chuyển hướng ép buộc về `/my-tickets` -> `/login`. Vi phạm trực tiếp yêu cầu REQ-ATT-09 và REQ-ATT-10 của SPEC, gây trượt 9 bài kiểm thử UI/UX.

### 🟠 P1 - Lỗi biến mất Slider sự kiện trên trang chủ (Vanishing Slider Tab)
- **Vị trí:** `frontend/src/pages/HomePage.jsx` (Dòng 146 và 319-322).
- **Vấn đề:** Tab "Mới mở bán" lọc sự kiện theo `e.status === 'PUBLISHED' || !e.status`. Tuy nhiên toàn bộ sự kiện đang mở bán trong cơ sở dữ liệu có trạng thái chuẩn là `'LIVE'`. Do đó mảng `upcomingEvents` trả về rỗng, kích hoạt điều kiện `{upcomingEvents.length > 0 && (` gỡ bỏ hoàn toàn `SliderSection` khỏi DOM, làm biến mất luôn thanh chuyển tab.

### 🟡 P2 - Số liệu thống kê giả lập trên Admin Analytics Dashboard
- **Vị trí:** `frontend/src/components/AdminAnalyticsDashboard.jsx` (Dòng 230, 246-320).
- **Vấn đề:** Lưu lượng người dùng trực tuyến theo giờ, tỷ lệ phân bổ người tham dự / ban tổ chức / quản trị viên, và số lượng báo cáo vi phạm được tính toán dựa trên hàm toán học giả lập hình sin (`hourActivityFactor`) và công thức cộng số cứng (`refundedOrders.length + 4`) thay vì truy vấn dữ liệu thực tế.

### 🟡 P2 - Mã nguồn rác và tệp cơ sở dữ liệu bỏ hoang
- **Vị trí:** `backend/src/services/seating.service.js` (397 dòng), `backend/src/services/waiting-room.service.js` (171 dòng), bảng cơ sở dữ liệu `seat_reservations`.
- **Vấn đề:** Sau khi SPEC chuyển đổi triệt để sang mô hình **Open Seating**, các dịch vụ này không còn được bất kỳ router nào import hay sử dụng, nhưng vẫn tồn tại gây phình to codebase và gây nhầm lẫn bảo trì.

---

## 4. MA TRẬN PHÂN LOẠI MỨC ĐỘ RỦI RO (SEVERITY MATRIX)

| Phân hệ | Critical (P0) | High (P1) | Medium (P2) | Low (P3) | Info | Tổng cộng |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Frontend** | 1 | 3 | 5 | 4 | 2 | **15** |
| **Backend & Logic** | 1 | 2 | 4 | 3 | 2 | **12** |
| **API Integration** | 0 | 2 | 3 | 2 | 1 | **8** |
| **Database & Schema** | 0 | 1 | 4 | 3 | 1 | **9** |
| **Security & Auth** | 1 | 1 | 3 | 2 | 1 | **8** |
| **Performance & Ops**| 0 | 1 | 3 | 2 | 1 | **7** |
| **Tổng cộng** | **3** | **10** | **22** | **16** | **8** | **59** |

---

## 5. KẾT LUẬN & ĐÁNH GIÁ TỔNG THỂ

1. **Khả năng triển khai (Deployability):** Hệ thống có nền tảng cấu trúc tương đối vững chắc, kiến trúc phân tầng rõ ràng, bộ test unit backend bao phủ tốt các kịch bản chuẩn (137/137 pass). Build frontend hoàn toàn sạch sẽ, không lỗi cú pháp hoặc bundler.
2. **Điểm nghẽn cần khắc phục khẩn cấp:** 
   - Khóa chặt cửa sau thanh toán OFFLINE trong `orders.service.js`.
   - Sửa lỗi gọi hàm `api.client` trong `AdminEventsTab.jsx`.
   - Sửa công thức tính hạn sử dụng mặc định của mã giảm giá trong `promos.service.js`.
   - Triển khai giao diện hoàn chỉnh cho `ReceiptPage.jsx` để đáp ứng đặc tả biên lai điện tử bảo mật.
3. **Chi tiết danh mục báo cáo:** Toàn bộ bằng chứng, mã nguồn, phân tích nguyên nhân gốc rễ và hướng dẫn khắc phục chi tiết được trình bày trong 14 báo cáo thành phần đi kèm trong thư mục `audit/`.
