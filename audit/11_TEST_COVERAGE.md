# BÁO CÁO ĐÁNH GIÁ PHẠM VI KIỂM THỬ (TEST COVERAGE & TEST GAPS)
## TICKETFLOW CODEBASE AUDIT

---

## 1. TỔNG QUAN HIỆN TRẠNG KIỂM THỬ CỦA HỆ THỐNG

Dự án Ticketflow sở hữu hệ thống kiểm thử tự động gồm 4 bộ test chuyên biệt phục vụ các tầng khác nhau:

```
┌───────────────────────────────────────────────────────────────┐
│                    TICKETFLOW TEST SUITES                     │
├───────────────────────────────┬───────────────────────────────┤
│ Backend Unit & Integration    │ 137 Tests (14 Suites)         │
│ Status: 100% PASS (137/137)   │ Tool: Node.js Native Test     │
├───────────────────────────────┼───────────────────────────────┤
│ System Lifecycle E2E          │ 155 Tests                     │
│ Status: 99.35% PASS (154/155) │ Tool: Custom E2E Runner       │
├───────────────────────────────┼───────────────────────────────┤
│ UI/UX Behavioral E2E          │ 230 Tests (4 Tiers)           │
│ Status: 94.78% PASS (218/230) │ Tool: Node Test + Assertions  │
├───────────────────────────────┼───────────────────────────────┤
│ Deliverables & Forensics      │ 4 Tiers (600 Assets)          │
│ Status: FAILED (Tier 1 & 4)   │ Tool: Python 3 Verification   │
└───────────────────────────────┴───────────────────────────────┘
```

---

## 2. PHÂN TÍCH CHI TIẾT CÁC BÀI KIỂM THỬ THẤT BẠI (TEST FAILURES)

### 2.1. Thất bại trong Bộ System E2E (`node tests/run-e2e.js`)
- **Tên test thất bại:** `3.4: Event Creation + Multi-Tier Configuration + Promo Code Application`.
- **Mã lỗi:** `AssertionError [ERR_ASSERTION]: Expected status 201 but got 400`.
- **Thông điệp backend trả về:** `{"error": "Promo code has expired"}`.
- **Nguyên nhân gốc rễ:**
  Khi test tạo sự kiện không chỉ định ngày bắt đầu cụ thể, backend mặc định `start_date = NOW()`. Tiếp theo khi tạo mã giảm giá không truyền hạn dùng, `promos.service.js` gán `expiry = ev.start_date`. Khi thực hiện đặt vé ở bước tiếp theo (sau 500ms), thời điểm đặt vé đã lớn hơn ngày hết hạn, khiến mã giảm giá bị từ chối.
- **Biện pháp khắc phục:** Cập nhật công thức tính hạn sử dụng mặc định của mã giảm giá trong `promos.service.js` thành ngày kết thúc sự kiện hoặc 30 ngày trong tương lai.

### 2.2. Thất bại trong Bộ UI/UX E2E (`node tests/e2e-ui-ux.test.js`)
Tổng cộng có **12 bài test thất bại**, phân bổ vào 2 nguyên nhân cốt lõi:

1. **Nhóm lỗi do `ReceiptPage.jsx` là trang stub giả lập (11 test thất bại):**
   - `11.1`: ReceiptPage renders itemized order summary table with structured columns.
   - `11.2`: Itemized receipt table is enclosed in a responsive scroll container.
   - `11.3`: ReceiptPage renders digital tickets with attendee information and QR codes.
   - `11.4`: ReceiptPage provides print CTA invoking window.print().
   - `11.5`: Print action button contract invokes window.print() for e-ticket generation.
   - `11.b4`: Invalid receipt ID renders user-friendly error card rather than runtime crash.
   - `3.3`: Attendee Details Collection with Custom Info + Offline Payment Method.
   - `3.6`: Malicious Attendee Attempting IDOR Cancellation while Order is RESERVED.
   - `3.11`: XSS Payload in Custom Attendee Data Rendered in Checkout Confirmation.
   - `4.1`: Complete Paid Conference Lifecycle.
   - `4.5`: IDOR Malicious Cancellation Defense & Security Isolation.
   *Nguyên nhân:* Tệp `ReceiptPage.jsx` hiện chỉ chứa `<Navigate to="/my-tickets" replace />`, không render bảng biên lai, không có nút in và không xử lý phân quyền biên lai công khai.

2. **Nhóm lỗi do kích thước vùng chạm trên di động (1 test thất bại):**
   - `5.b2`: Mobile icon buttons (e.g. notif delete btn) enforce min 44x44px touch bounding box.
   *Nguyên nhân:* Class `.notif-item-del-btn` trong CSS thiếu `min-width: 44px; min-height: 44px`.

### 2.3. Thất bại trong Bộ Asset Forensics (`python tests/e2e/assets/verify_all.py`)
- **Tier 1 (Counts & Strict Pattern):**
  - Báo lỗi: `Total file count mismatch: expected 600, got 801`.
  - Xuất hiện thư mục bất thường: `['stars']`.
  - Xuất hiện 201 tệp thừa: `['handbook.pdf', 'news_001.svg' ... 'news_020.svg']`.
- **Tier 4 (Integrity Forensics Audit):**
  - Báo lỗi: `check3_git_workspace_forensics: suspect_scripts_found`.
  - Phát hiện tệp script sinh tài nguyên trái quy định: `database/scripts/generate_star_assets.py`.
- **Nguyên nhân:** Có người đã tạo thêm các tệp asset cho tính năng News và Stars mà không cập nhật lại bộ quy tắc kiểm tra nghiêm ngặt của `verify_all.py`.

---

## 3. CÁC LỖ HỔNG KIỂM THỬ CÒN THIẾU (CRITICAL TEST GAPS)

Mặc dù hệ thống có trên 500 bài kiểm thử, đội ngũ QA phát hiện các khoảng trống kiểm thử nguy hiểm sau chưa có test case tự động bao phủ:

### 🔴 Lỗ hổng 1: Chưa có Test case chống gian lận thanh toán (Payment Bypass Regression Test)
- Hiện tại không có bài test nào kiểm tra xem việc gửi request checkout với `payment_method = 'OFFLINE'` hoặc `'CARD'` trên đơn hàng có tiền (> 0đ) có bị từ chối hay không. Đây là lý do khiến lỗ hổng P0 tồn tại âm thầm trong codebase mà không bị phát hiện.
- **Test case cần thêm:**
  - *Given:* Đơn hàng trị giá 500,000 VND ở trạng thái `RESERVED`.
  - *When:* Gửi POST `/api/orders/:id/checkout` với `payment_method = 'OFFLINE'`.
  - *Then:* Hệ thống BẮT BUỘC trả về lỗi HTTP 400 và trạng thái đơn hàng không được chuyển thành `COMPLETED`.

### 🔴 Lỗ hổng 2: Chưa có Test kiểm tra tranh chấp đồng thời (Concurrency / Race Condition Test)
- Chưa có bài test mô phỏng kịch bản 20 người dùng đồng thời gửi request đặt mua 1 chiếc vé cuối cùng để kiểm tra hiện tượng âm kho (Negative Stock).
- **Test case cần thêm:**
  - Tạo hạng vé có số lượng = 1.
  - Sử dụng `Promise.all` bắn 10 request giữ chỗ cùng lúc.
  - Kỳ vọng: Đúng 1 request thành công (HTTP 201), 9 request còn lại nhận mã lỗi hết vé (HTTP 400/409). Tồn kho cuối cùng phải bằng đúng 0.

### 🟠 Lỗ hổng 3: Chưa có Test tự động cho nút "Hoàn tiền hàng loạt" phía Frontend
- Lỗi gọi hàm `api.client.post` trong `AdminEventsTab.jsx` bị bỏ lọt vì bộ test UI/UX hiện tại kiểm tra giao diện bằng cách đọc nội dung tệp tĩnh (static regex check) mà không thực thi tương tác click thật trên trình duyệt (E2E Headless Browser).
- **Test case cần thêm:** Tích hợp Playwright E2E mô phỏng Admin đăng nhập, mở modal Hoàn tiền hàng loạt, click nút Xác nhận và kiểm tra API network call thành công.

### 🟡 Lỗ hổng 4: Chưa có Test kiểm tra Rate Limiting
- Do cờ `DISABLE_RATE_LIMIT=true`, các bài test không thể đánh giá được năng lực tự bảo vệ của hệ thống trước các đợt tấn công brute force hoặc DDoS.
- **Test case cần thêm:** Gửi 100 request liên tiếp trong 1 giây vào `/api/auth/login` và xác nhận nhận được HTTP 429 Too Many Requests từ request thứ 11 trở đi.
