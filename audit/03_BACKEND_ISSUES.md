# BÁO CÁO CÁC VẤN ĐỀ VÀ LỖI PHÂN HỆ BACKEND (BACKEND ISSUES)
## TICKETFLOW CODEBASE AUDIT

---

### BE-ISSUE-01: Lỗ hổng nghiêm trọng cho phép vượt qua thanh toán bằng phương thức OFFLINE / CARD
- **Module & Chức năng:** `Order Management & Payment Gateway` / `orders.service.js` -> `checkoutOrder`.
- **Mức độ nghiêm trọng (Severity):** 🔴 **Critical (P0)**.
- **Trạng thái xác minh:** Confirmed (Đã xác minh và tái hiện thành công bằng kiểm thử động).
- **Đường dẫn tệp & Dòng:** `backend/src/services/orders.service.js` (Dòng 673-681 và Dòng 734-742).
- **Đoạn code liên quan:**
  ```javascript
  // Dòng 673-681:
  const isConfirmedPayment =
    isFreeOrder ||
    (!isGateway && (payment_method === 'OFFLINE' || payment_method === 'CARD'));

  if (isConfirmedPayment) {
    resolvedPaymentStatus = isFreeOrder ? 'NO_PAYMENT_REQUIRED' : 'PAID';
    resolvedPaymentGateway = isFreeOrder ? 'FREE' : (payment_method || 'OFFLINE');
    resolvedPaymentTxnId = payment_intent_id || (isFreeOrder ? null : `TXN-${order.id}-${Date.now()}`);
    resolvedOrderStatus = 'COMPLETED';
  }

  // Dòng 734-742:
  const isConfirmedPayment =
    isFreeOrder ||
    (!isGatewayDb && (payment_method === 'OFFLINE' || payment_method === 'CARD'));

  if (isConfirmedPayment) {
    resolvedPaymentStatus = isFreeOrder ? 'NO_PAYMENT_REQUIRED' : 'PAID';
    resolvedPaymentGateway = isFreeOrder ? 'FREE' : (payment_method || 'OFFLINE');
    resolvedPaymentTxnId = payment_intent_id || (isFreeOrder ? null : `TXN-${order.id}-${Date.now()}`);
    resolvedOrderStatus = 'COMPLETED';
  }
  ```
- **Mô tả vấn đề:** Khi một request checkout đơn hàng gửi lên API với `payment_method: 'OFFLINE'` hoặc `'CARD'`, hệ thống coi đây là phương thức đã được thanh toán xác nhận (`isConfirmedPayment = true`). Đơn hàng được cập nhật thẳng sang `status: 'COMPLETED'`, `payment_status: 'PAID'`, sinh mã giao dịch giả lập `TXN-...`, và phát hành vé điện tử thật kèm mã vạch/mã QR hoạt động đầy đủ (`status: 'ACTIVE'`).
- **Nguyên nhân gốc rễ (Root Cause):** Tàn dư logic từ phiên bản cũ (hỗ trợ thanh toán tiền mặt tại cổng) chưa được gỡ bỏ triệt để khi chuyển sang `SPEC.md` v3.3.0. Nguyên tắc số 1 của SPEC (Strict Online-Only Payment 100%) quy định cấm tuyệt đối mọi hình thức thanh toán offline hoặc chuyển khoản thủ công. Mọi đơn hàng có giá trị > 0 bắt buộc phải chuyển sang `PENDING_PAYMENT` và chỉ được chuyển `COMPLETED` khi nhận được IPN webhook hợp lệ từ cổng thanh toán đối tác (VNPAY / Gateway Online).
- **Điều kiện xảy ra:** Bất kỳ kẻ tấn công hoặc người dùng nào gọi API `POST /api/orders/:id/checkout` với body `{ "payment_method": "OFFLINE" }`.
- **Các bước tái hiện:**
  1. Tạo đơn hàng giữ chỗ có tổng tiền lớn hơn 0đ (ví dụ 500,000 VND).
  2. Dùng curl/Postman gửi request:
     ```bash
     curl -X POST http://localhost:3000/api/orders/{orderId}/checkout \
       -H "Content-Type: application/json" \
       -d '{"payment_method": "OFFLINE", "buyer_name": "Test Attacker", "buyer_email": "attacker@example.com"}'
     ```
  3. Quan sát kết quả: Đơn hàng hoàn tất tức thì (`status: COMPLETED`), vé được xuất đầy đủ mà không mất một đồng nào.
- **Bằng chứng thực tế:** Đã tái hiện trong môi trường test: Đơn hàng 86 trị giá 4,900 VND đã được duyệt `COMPLETED` và cấp mã vé `TKT-86-200-AC0A8A` với trạng thái `ACTIVE` (đã dọn dẹp dữ liệu thử nghiệm).
- **Ảnh hưởng:** 
  - **Tài chính:** Thất thoát doanh thu 100%, gian lận vé quy mô lớn.
  - **Bảo mật:** Vi phạm nghiêm trọng kiến trúc thanh toán và chính sách kinh doanh.
- **Module liên quan:** `orders.service.js`, `payment.service.js`, `orders.controller.js`.
- **Giải pháp đề xuất:** 
  1. Xóa hoàn toàn nhánh kiểm tra `payment_method === 'OFFLINE' || payment_method === 'CARD'`.
  2. Đơn hàng chỉ được `isConfirmedPayment = true` DUY NHẤT khi `isFreeOrder === true` (tổng tiền = 0đ).
  3. Nếu `tot > 0`, bắt buộc gán `resolvedOrderStatus = 'PENDING_PAYMENT'`, `resolvedPaymentStatus = 'PENDING'`, chuyển hướng người dùng sang cổng thanh toán trực tuyến.
- **Test case bổ sung:** Regression test gửi request `payment_method: 'OFFLINE'` và xác nhận hệ thống trả về lỗi `400 Invalid payment method` hoặc chuyển sang `PENDING_PAYMENT`.

---

### BE-ISSUE-02: Lỗi hết hạn sớm mã giảm giá do mặc định hạn dùng bằng ngày bắt đầu sự kiện
- **Module & Chức năng:** `Promotions & Discounts` / `promos.service.js` & `orders.service.js`.
- **Mức độ nghiêm trọng (Severity):** 🟠 **High (P1)**.
- **Trạng thái xác minh:** Confirmed (Gây lỗi trượt bài kiểm thử E2E 3.4).
- **Đường dẫn tệp & Dòng:** `backend/src/services/promos.service.js` (Dòng 53-54) và `backend/src/services/orders.service.js` (Dòng 273-278).
- **Đoạn code liên quan:**
  ```javascript
  // promos.service.js Dòng 53-54:
  // Luôn luôn có ngày hết hạn (mặc định là ngày diễn ra sự kiện hoặc 30 ngày sau)
  const defaultExpiry = ev.start_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const cleanExpiry = expires_at || expiry || expiry_date || defaultExpiry;

  // orders.service.js Dòng 273-278:
  const now = new Date();
  if (pRow.expiry_date && new Date(pRow.expiry_date) < now) {
    const promoErr = new Error('Promo code has expired');
    promoErr.statusCode = 400;
    throw promoErr;
  }
  ```
- **Mô tả vấn đề:** Khi tạo sự kiện mới mà không chỉ định rõ thời điểm tương lai xa (ví dụ sự kiện tạo với `start_date` mặc định là `new Date().toISOString()`), sau đó tạo mã giảm giá không truyền ngày hết hạn, mã giảm giá sẽ nhận hạn dùng chính là `ev.start_date`. Khi khách hàng đặt vé chỉ vài giây sau đó, thời điểm kiểm tra `now` đã vượt qua `pRow.expiry_date`, khiến API ném lỗi `Promo code has expired`.
- **Nguyên nhân gốc rễ (Root Cause):** `defaultExpiry` ưu tiên lấy `ev.start_date` mà không kiểm tra xem `ev.start_date` có lớn hơn thời điểm hiện tại (`NOW()`) hay không. Nếu `ev.start_date <= now`, mã giảm giá bị hết hạn ngay tại mili-giây nó được tạo ra.
- **Điều kiện xảy ra:** Bất kỳ sự kiện nào có `start_date` gần sát hiện tại hoặc bằng ngày tạo, sau đó tạo promo code không truyền tham số hạn dùng riêng.
- **Các bước tái hiện:**
  1. Chạy test `tests/run-e2e.js`.
  2. Quan sát Test 3.4: `3.4: Event Creation + Multi-Tier Configuration + Promo Code Application`.
  3. Test tạo event, tạo tier, tạo promo code, sau đó gửi order reservation kèm promo code.
  4. Lỗi ném ra: `AssertionError: Expected status 201 but got 400. Promo code has expired`.
- **Expected Behavior:** Mã giảm giá mặc định phải có hiệu lực ít nhất tới ngày kết thúc sự kiện (`ev.end_date`) hoặc nếu ngày đó trong quá khứ thì cộng thêm 30 ngày kể từ hiện tại (`Date.now() + 30 days`).
- **Actual Behavior:** Nhận `ev.start_date` trong quá khứ hoặc hiện tại, khiến mã bị hết hạn lập tức.
- **Giải pháp đề xuất:** Sửa logic tính `defaultExpiry` trong `promos.service.js`:
  ```javascript
  const eventTargetDate = ev.end_date || ev.start_date;
  const isFuture = eventTargetDate && new Date(eventTargetDate).getTime() > Date.now();
  const defaultExpiry = isFuture 
    ? eventTargetDate 
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  ```

---

### BE-ISSUE-03: Mã nguồn rác và tệp dịch vụ bỏ hoang trong backend
- **Module & Chức năng:** `Backend Architecture` / `seating.service.js` & `waiting-room.service.js`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp:** 
  - `backend/src/services/seating.service.js` (397 dòng mã).
  - `backend/src/services/waiting-room.service.js` (171 dòng mã).
- **Mô tả vấn đề:** Sau khi SPEC v3.3.0 chuẩn hóa sang mô hình vé Open Seating (không chọn số ghế cá nhân để tăng tốc độ thanh toán và giảm xung đột giữ chỗ), hai tệp service này không còn được bất kỳ router hoặc controller nào import hay gọi tới.
- **Nguyên nhân gốc rễ:** Lập trình viên không dọn dẹp các tệp cũ sau khi refactor kiến trúc sang SPEC v3.3.0.
- **Ảnh hưởng:** Phình to codebase, gây nhầm lẫn cho đội ngũ phát triển mới, tiêu tốn thời gian phân tích và review mã nguồn.
- **Giải pháp đề xuất:** Di chuyển vào thư mục lưu trữ `legacy/` hoặc xóa bỏ hoàn toàn hai tệp này khỏi `backend/src/services/`.

---

### BE-ISSUE-04: Dịch vụ Stars & Nghệ sĩ hoạt động 100% trên bộ nhớ RAM (In-Memory)
- **Module & Chức năng:** `Stars & Artists Directory` / `stars.service.js`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `backend/src/services/stars.service.js` (Dòng 10-60).
- **Mô tả vấn đề:** Dịch vụ `stars.service.js` lưu trữ toàn bộ dữ liệu hồ sơ nghệ sĩ, lượt theo dõi (`this.userFollows = new Map()`) và thông tin liên quan bên trong mảng RAM của tiến trình Node.js. Không có bất kỳ bảng dữ liệu nào (`stars`, `star_follows`) trong cơ sở dữ liệu PostgreSQL.
- **Hậu quả:** 
  1. Khi server Node.js restart, nâng cấp hoặc deploy phiên bản mới, toàn bộ dữ liệu người dùng bấm "Theo dõi nghệ sĩ" bị xóa sạch.
  2. Không thể mở rộng kiến trúc chạy đa tiến trình (Clustering / PM2) hoặc serverless vì bộ nhớ RAM giữa các instance không đồng bộ được với nhau.
- **Giải pháp đề xuất:** Viết migration SQL tạo 2 bảng `stars` và `star_follows`, chuyển toàn bộ logic đọc/ghi từ biến `this.initialStars` và `Map` sang truy vấn PostgreSQL.

---

### BE-ISSUE-05: Không nhất quán giá trị mặc định của cột `orders.payment_status`
- **Module & Chức năng:** `Database Integrity` / `orders` table & services.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp:** `001_initial_schema.sql`, `021_sync_schema_with_codebase.sql`, `payment.service.js`.
- **Mô tả vấn đề:** 
  - Trong schema ban đầu (`001_initial_schema.sql`), giá trị mặc định của `payment_status` là `'AWAITING_PAYMENT'`.
  - Trong `021_sync_schema_with_codebase.sql`, dữ liệu được cập nhật sang `'UNPAID'`.
  - Trong khi đó `payment.service.js` và `orders.service.js` khi tạo hoặc chờ thanh toán lại gán giá trị `'PENDING'`.
- **Ảnh hưởng:** Các câu lệnh SQL truy vấn đơn chờ thanh toán nếu dùng cú pháp `WHERE payment_status = 'PENDING'` sẽ bỏ sót các bản ghi có giá trị `UNPAID` hoặc `AWAITING_PAYMENT`, gây sai lệch báo cáo tài chính và đối soát.
- **Giải pháp đề xuất:** Chuẩn hóa một hằng số enum duy nhất trong toàn bộ backend: `UNPAID` (hoặc `PENDING_PAYMENT` theo đúng SPEC v3.3.0).

---

### BE-ISSUE-06: Vô hiệu hóa Rate Limiting trong môi trường backend
- **Module & Chức năng:** `Security / Rate Limiting` / `backend/.env` & `rate-limiter.middleware.js`.
- **Mức độ nghiêm trọng (Severity):** 🟡 **Medium (P2)**.
- **Trạng thái xác minh:** Confirmed.
- **Đường dẫn tệp & Dòng:** `backend/.env` (Dòng 5): `DISABLE_RATE_LIMIT=true`.
- **Mô tả vấn đề:** Biến môi trường `DISABLE_RATE_LIMIT` được bật thành `true` để vượt qua các bài test tốc độ cao, nhưng vô tình làm vô hiệu hóa toàn bộ cơ chế bảo vệ chống brute force đăng nhập, spam tạo đơn hàng và vét vé tự động trên các endpoint công khai.
- **Giải pháp đề xuất:** Bật lại rate limiter theo mặc định cho môi trường production, chỉ cho phép bypass khi biến môi trường `NODE_ENV === 'test'` hoặc qua secret header chuyên dụng của test runner.

---

### BE-ISSUE-07: Sai lệch ID sự kiện trong hồ sơ nghệ sĩ của `stars.service.js`
- **Module & Chức năng:** `Stars & Discovery` / `stars.service.js` (Dòng 50-65).
- **Mức độ nghiêm trọng (Severity):** 🟢 **Low (P3)**.
- **Trạng thái xác minh:** Confirmed.
- **Mô tả vấn đề:** Trong timeline lịch biểu diễn của Nghệ sĩ ID 1 (7UPPERCUTS), sự kiện có ID = 2 được gán tên là "YÊU HOÀ BÌNH 2024". Nhưng trong cơ sở dữ liệu thật, sự kiện ID = 2 lại là "Saigon Jazz Night - Giao Lộ Âm Nhạc". Khi khách hàng bấm vào link xem sự kiện từ trang nghệ sĩ sẽ bị dẫn tới sự kiện nhạc Jazz hoàn toàn không liên quan.
- **Giải pháp đề xuất:** Đồng bộ đúng ID của sự kiện thực tế trong database hoặc cập nhật dữ liệu seed sự kiện cho khớp với hồ sơ nghệ sĩ.
