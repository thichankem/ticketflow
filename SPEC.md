# TÀI LIỆU ĐẶC TẢ YÊU CẦU NGHIỆP VỤ VÀ THIẾT KẾ KỸ THUẬT HỆ THỐNG TICKETFLOW
## (COMPREHENSIVE PRODUCT REQUIREMENTS & TECHNICAL SPECIFICATION - CANONICAL SINGLE SOURCE OF TRUTH)

> **Mã dự án:** `TICKETFLOW-CORE`  
> **Phiên bản tài liệu:** `3.3.0-NEWS-AND-ORGANIZER-POSTS-INTEGRATION`  
> **Trạng thái:** `OFFICIAL / APPROVED MASTER SPECIFICATION`  
> **Nguyên tắc quản lý tệp (`AGENTS.md`):** Duy trì duy nhất một tệp đặc tả chuẩn mực `SPEC.md`, tuyệt đối không tạo bản sao hoặc tệp phụ mang hậu tố `_v2`, `_new`, `_fixed`.  
> **Mục tiêu cốt lõi:** Nền tảng phân phối vé sự kiện và quản lý dòng tiền tốc độ cao đa người thuê (Multi-tenant Event Ticketing Platform), thanh toán trực tuyến 100%, bảo vệ kho vé bằng giao dịch nguyên tử (Atomic Inventory Reservation), phát hành vé theo hạng vé (Tier-based Ticketing & Open Seating), phân quyền RBAC 3 cấp bảo mật nghiêm ngặt (`ATTENDEE`, `ORGANIZER`, `ADMIN`), mã QR chuẩn vector SVG, phòng chống gian lận đa tầng, vận hành hoàn tiền đa giai đoạn an toàn và cung cấp hệ thống báo cáo doanh thu tài chính minh bạch.

---

## 1. TỔNG QUAN HỆ THỐNG & CÁC NGUYÊN TẮC BẤT BIẾN

### 1.1. Sứ mệnh & Tầm nhìn
TicketFlow là nền tảng quản trị và bán vé sự kiện đa người thuê (Multi-tenant Event Management & Ticketing Engine) hoạt động theo mô hình Single Page Application (React Hooks) kết hợp kiến trúc Backend RESTful Service và cơ sở dữ liệu PostgreSQL. Hệ thống được thiết kế để chịu tải cao trong các đợt mở bán giờ cao điểm (Flash Sale), triệt tiêu hoàn toàn rủi ro bán vượt kho vé (Overselling), xử lý giao dịch trực tiếp tốc độ cao kèm rate limiting nghiêm ngặt, cách ly dữ liệu giữa các Ban tổ chức và bảo vệ quyền lợi tài chính của tất cả các bên thông qua cơ chế ký quỹ và hoàn tiền đa giai đoạn.

### 1.2. Bảy Nguyên Tắc Thiết Kế Bất Biến (Non-negotiable Architectural Principles)

1. **Thanh toán Trực tuyến 100% (Strict Online-Only Payment & Webhook Verification):**  
   Triệt tiêu hoàn toàn thanh toán ngoại tuyến. Cấm tuyệt đối mọi hình thức `OFFLINE`, `CASH`, `PAY_LATER` trên toàn bộ hệ thống API và cơ sở dữ liệu. Mọi đơn hàng có giá trị thanh toán lớn hơn 0 đồng bắt buộc phải qua trạng thái `PENDING_PAYMENT` và chỉ được xác nhận `COMPLETED` sau khi nhận được tín hiệu xác thực bảo mật từ Cổng thanh toán (Webhook HMAC-SHA256 hoặc Online Sandbox Adapter trong môi trường kiểm thử). Các đơn hàng miễn phí (0 đồng) được hệ thống tự động hoàn tất tức thì.
2. **Phát hành vé theo Hạng vé (Tier-Based Ticketing & Open Seating):**  
   Hệ thống quản lý và bán vé nghiêm ngặt theo **Hạng vé** (Ticket Tier: Standard, VIP, Early Bird, Free, Donation...). Hệ thống phần mềm **không quản lý ma trận tọa độ ghế chi tiết**, không gán số hàng/số ghế tự động trên ảnh hay cơ sở dữ liệu. Người tham dự sở hữu vé của hạng vé tương ứng và việc sắp xếp vị trí ngồi thực tế sẽ do Ban tổ chức điều phối trực tiếp tại địa điểm sự kiện (Open Seating).
3. **Khóa Kho vé Nguyên tử Đơn nhất (Single Atomic Transaction Reservation):**  
   Toàn bộ chuỗi thao tác giữ chỗ: Kiểm tra số lượng vé khả dụng -> Trừ kho vé bằng khóa cấp hàng (`SELECT ... FOR UPDATE` sắp xếp theo ID chống deadlock) -> Áp dụng mã giảm giá -> Tạo đơn hàng giữ chỗ 15 phút phải nằm trọn trong **duy nhất một PostgreSQL Database Transaction**. Nếu bất kỳ bước nào gặp lỗi, toàn bộ giao dịch lập tức `ROLLBACK 100%`, triệt tiêu hoàn toàn rủi ro rò rỉ kho vé hoặc tạo đơn hàng ảo.
4. **Giữ Chỗ Vé Trực Tiếp & Kiểm Soát Tần Suất Chống Bot (Direct High-Throughput Reservation & Rate Limiting):**  
   Hệ thống xử lý giao dịch giữ chỗ vé trực tiếp với thuật toán khóa kho nguyên tử cấp hàng và cơ chế phòng vệ chống gian lận đa tầng: Rate limiter 25 req/phút/IP, xác thực Idempotency token chống spam bot, triệt tiêu hoàn toàn sự phụ thuộc vào hàng đợi ảo (Virtual Waiting Room), đảm bảo trải nghiệm mua vé tức thì, minh bạch và thông suốt.
5. **Cơ chế Xác thực Mật mã Chặt chẽ (Strict Cryptographic Auth & RBAC):**  
   100% phiên làm việc phải được xác minh chữ ký số mật mã thông qua JSON Web Token (JWT). Xóa bỏ hoàn toàn mọi cơ chế giải mã token dự phòng (không dùng Base64 fallback). Áp dụng mô hình Hai chìa khóa (Dual-Token): Access Token ngắn hạn (15 phút) lưu trong bộ nhớ ứng dụng và Refresh Token dài hạn (7 ngày) lưu trong `HttpOnly, Secure, SameSite=Lax/Strict Cookie`.
6. **Độc quyền Đăng ký Tài khoản cho Người mua vé & Giới Hạn Quyền Phân Quyền Quản Trị (Attendee-Only Self-Registration & Admin Privilege Escalation Prevention):**  
   Cổng đăng ký tài khoản công khai `POST /api/auth/register` cưỡng chế 100% vai trò tạo ra là `ATTENDEE`. Mọi nỗ lực truyền tham số vai trò `ORGANIZER` hoặc `ADMIN` đều bị hệ thống vô hiệu hóa. Quyền hạn Ban tổ chức (`ORGANIZER`) chỉ được khởi tạo hoặc phê duyệt bởi Quản trị viên sàn (`ADMIN`).  
   **Đặc biệt:** Quản trị viên sàn (`ADMIN`) **tuyệt đối không có quyền phân quyền người khác làm Admin** hoặc tạo tài khoản mới mang vai trò `ADMIN`. Admin chỉ có thẩm quyền gán hoặc chuyển đổi qua lại giữa hai vai trò `ATTENDEE` và `ORGANIZER`. Mọi hành vi cố gắng cấp quyền `ADMIN` cho người khác qua giao diện hay API đều bị chặn đứng và phản hồi mã lỗi HTTP 403 Forbidden.
7. **Bảo Vệ Dòng Tiền & Quy Trình Hoàn Tiền Đa Giai Đoạn (Financial Ledger & Real Refund Orchestration):**  
   Toàn bộ doanh thu bán vé được ghi nhận vào sổ cái ký quỹ (`escrow_accounts`) gắn liền với từng sự kiện. Việc hoàn tiền không ghi nhận thành công ảo khi mới chỉ tạo yêu cầu: tiền chỉ được trừ và ghi nhận `REFUNDED` khi đã được xử lý qua cổng thanh toán. Quản trị viên sàn có quyền thực thi lệnh Hoàn tiền Hàng loạt (Mass Refund) khi sự kiện bị hủy bỏ hoặc Ban tổ chức vi phạm chính sách, tự động hoàn trả 100% cho người mua vé.

---

## 2. YÊU CẦU NGHIỆP VỤ PHÂN THEO 3 VAI TRÒ (RBAC USER STORIES)

```
+-----------------------------------------------------------------------------------+
|                            HỆ THỐNG PHÂN QUYỀN TICKETFLOW                         |
+------------------------------------+----------------------------------------------+
| Khách Mua Vé (ATTENDEE)            | Đăng ký tự do, mua vé online 100%, hủy vé    |
|                                    | có điều kiện, đón đọc tin tức & thông báo    |
|                                    | BTC, nhận thông báo in-app, hồ sơ cá nhân.   |
+------------------------------------+----------------------------------------------+
| Ban Tổ Chức (ORGANIZER)            | Admin cấp/duyệt, quản lý sự kiện/hạng vé,    |
|                                    | đăng bài viết & thông báo bảng tin sự kiện,  |
|                                    | quản lý khách mời, xem dashboard analytics,  |
|                                    | xuất CSV người tham dự/báo cáo doanh thu.    |
+------------------------------------+----------------------------------------------+
| Quản Trị Viên Sàn (ADMIN)          | Giám sát toàn sàn, duyệt/quản lý Organizer,  |
|                                    | kích hoạt Mass Refund, quản lý người dùng    |
|                                    | (chỉ phân quyền Attendee/Organizer, tuyệt    |
|                                    | đối KHÔNG có quyền phân quyền làm Admin),    |
|                                    | tạm ngưng/khóa tài khoản vi phạm, phát thông |
|                                    | báo toàn sàn, xuất kiểm toán tài chính CSV.  |
+------------------------------------+----------------------------------------------+
```

### 2.1. Vai trò 1: Khách Mua Vé & Người Tham Dự (Attendee)

* **REQ-ATT-01: Tự phục vụ Đăng ký & Đăng nhập An toàn:**  
  Người dùng tự do đăng ký tài khoản với vai trò `ATTENDEE` bằng Tên, Email và Mật khẩu (tối thiểu 8 ký tự gồm cả chữ và số). Đăng nhập thành công nhận Access Token (15 phút) trong memory và Refresh Token (7 ngày) trong HttpOnly Cookie. Hệ thống từ chối mọi nỗ lực tự phong vai trò `ORGANIZER` hoặc `ADMIN`.
* **REQ-ATT-02: Khám phá & Gợi ý Sự kiện Đa tầng:**  
  Xem danh sách sự kiện mở bán công khai (`LIVE`). Cung cấp thuật toán gợi ý Hybrid: 35% Thể loại sự kiện (Category), 25% Thẻ chủ đề (Tags), 25% Lịch sử duyệt xem & mua vé và 15% Khoảng cách địa lý. Đối với người dùng mới (Cold-start), gợi ý dựa trên sự kiện nổi bật và khoảng cách địa lý mặc định.
* **REQ-ATT-03: Định vị Khoảng cách Tỉnh/Thành Tức thì:**  
  Khách chọn hoặc được nhận diện vị trí Tỉnh/Thành phố hiện tại; hệ thống đối chiếu tọa độ trung tâm hành chính tỉnh/thành tổ chức sự kiện qua Bảng tra cứu cự ly nhanh (Fast Province Lookup Table theo công thức Haversine) để hiển thị khoảng cách ước tính (ví dụ: *"Cách bạn ~15 km"* hoặc *"Cùng tỉnh/thành với bạn"*).
* **REQ-ATT-04: Trang Sự kiện Dạng Blog & Xem Tài liệu PDF:**  
  Xem nội dung giới thiệu sự kiện dạng các khối đa phương tiện (Rich Blog Blocks: tiêu đề, đoạn văn, danh sách, hình ảnh). Xem trực tuyến và tải về các tài liệu PDF đính kèm (Brochure, Cẩm nang, Lịch trình). Toàn bộ nội dung hiển thị được khử nhiễm XSS (DOMPurify).
* **REQ-ATT-05: Mua Cùng Lúc Nhiều Hạng Vé Trong Đơn Hàng (Multi-tier Ticket Selection & Direct Reservation):**  
  Chọn và đặt giữ chỗ đồng thời nhiều hạng vé khác nhau (Vé trả phí, vé miễn phí, vé tài trợ) trực tiếp trong cùng một đơn hàng của sự kiện (thay thế hoàn toàn mô hình giỏ hàng trung gian lưu trữ chéo sự kiện); kiểm tra chặt chẽ số lượng vé tối thiểu (`min_per_order`) và tối đa (`max_per_order`) của từng hạng vé trên cả frontend và backend thông qua `BookingContext` và quy trình giữ chỗ nguyên tử 15 phút.
* **REQ-ATT-06: Áp Dụng Mã Ưu Đãi Giảm Giá (Promo Code Engine):**  
  Nhập mã giảm giá để được trừ tiền theo phần trăm (`PERCENTAGE`) hoặc số tiền cố định (`FIXED`). Hệ thống tự động chuẩn hóa viết hoa mã voucher, kiểm tra thời hạn hiệu lực, số lượt dùng còn lại (`used_count < max_uses`) và trừ lượt dùng nguyên tử trong database transaction. Khi đơn giữ chỗ hết hạn hoặc hủy, lượt dùng mã giảm giá được phục hồi nguyên vẹn.
* **REQ-ATT-07: [Đã Bãi Bỏ / Retired] Hàng Đợi Ảo Giờ Cao Điểm (Virtual Waiting Room):**  
  Tính năng phòng chờ và hàng đợi ảo đã được bãi bỏ hoàn toàn khỏi hệ thống nhằm đơn giản hóa kiến trúc và tối ưu hóa trải nghiệm giữ chỗ trực tiếp với khóa kho nguyên tử đơn nhất và rate limiter 25 req/phút/IP.
* **REQ-ATT-08: Khóa Vé Giữ Chỗ 15 Phút & Giới Hạn Tần Suất:**  
  Khi bấm đặt vé, hệ thống khóa số lượng vé trong kho trong vòng 15 phút (`expires_at = NOW() + 15m`), hiển thị đồng hồ đếm ngược trực tiếp trên giao diện Checkout. Áp dụng Rate Limiting tối đa 25 lượt giữ vé/phút/IP.
* **REQ-ATT-09: Thanh toán Trực tuyến 100% & Biên lai Điện tử Phân quyền (Digital Receipt):**  
  Thanh toán toàn bộ qua Cổng thanh toán trực tuyến bảo mật. Đơn hàng 0 đồng được duyệt thành công tức thì (`status = 'COMPLETED'`). Đơn hàng > 0 đồng chuyển sang `PENDING_PAYMENT` và chỉ chuyển `COMPLETED` khi có xác thực thanh toán tin cậy. Biên lai điện tử phân tách 2 mức bảo mật:
  - **Biên lai đầy đủ cho Chủ đơn / Admin:** Truy cập khi đã xác thực, hiển thị đầy đủ thông tin thanh toán, mã vé và mã QR vé điện tử.
  - **Biên lai chia sẻ công khai (`/receipt/:publicId`):** Tra cứu qua token ngẫu nhiên `public_id`, chỉ hiển thị thông tin tóm tắt thanh toán, tên sự kiện, họ tên người mua; **không hiển thị mã QR vé hay chuỗi băm vé** nhằm bảo vệ quyền sử dụng vé.
* **REQ-ATT-10: Nhận Vé Điện Tử Kèm Mã QR Vector SVG Chuẩn Hóa:**  
  Mỗi người tham dự trong đơn hàng hoàn tất được cấp một vé điện tử riêng biệt có in mã định danh vé dạng chuỗi (`TKT-...`) và mã QR chuẩn vector SVG (ISO/IEC 18004, Error Correction M). Vé hiển thị rõ Tên sự kiện, Thời gian, Địa điểm, Họ tên người tham dự và **Hạng vé** (không hiển thị số ghế chi tiết do áp dụng Open Seating).
* **REQ-ATT-11: [Đã Loại Bỏ] Toàn Bộ Tính Năng Lưu / Yêu Thích Sự Kiện (Favorites / Wishlist):**  
  Toàn bộ tính năng Lưu/Yêu thích sự kiện của khách hàng, bảng `event_favorites` và các nút thả tim trên giao diện đã được loại bỏ hoàn toàn khỏi hệ thống nhằm tinh giản trải nghiệm người dùng và tối ưu tài nguyên lưu trữ.
* **REQ-ATT-12: Hủy Vé & Hoàn Tiền Có Điều Kiện:**  
  Khách có thể chủ động hủy vé và nhận hoàn tiền trực tuyến trên giao diện "Vé của tôi" nếu đơn hàng đáp ứng đủ điều kiện chính sách hoàn tiền của sự kiện (Số ngày sau khi mua $\le$ `max_days_after_purchase` VÀ Số ngày trước sự kiện $\ge$ `min_days_before_event`). Vé sau khi hủy thành công được lập tức thu hồi (`CANCELLED`) và cộng trả lại kho mở bán cho khách khác.
* **REQ-ATT-13: Quyền Lợi Khi Sự Kiện Dời Lịch hoặc Hủy Bỏ:**  
  Trường hợp sự kiện dời ngày, khách có quyền bảo lưu vé hoặc bấm yêu cầu hoàn tiền 100%. Trường hợp sự kiện bị hủy bỏ hoàn toàn (`CANCELLED`), hệ thống khởi tạo lệnh hoàn tiền 100% tự động về phương thức thanh toán ban đầu và vô hiệu hóa vé.
* **REQ-ATT-14: Thanh Điều Hướng Khách Mua Vé Tinh Gọn (Streamlined Attendee Navigation):**  
  Thanh điều hướng chính của khách hàng bao gồm các liên kết cốt lõi: `Khám Phá` (trang chủ khám phá sự kiện, bộ lọc danh mục và gợi ý), `Stars` (cổng nghệ sĩ, ban nhạc và ban tổ chức xác thực), `Vé Của Tôi` (quản lý vé đang hiệu lực & lịch sử mua hàng), `Tin Tức` (bảng tin & thông báo BTC) cùng Trung tâm thông báo và Hồ sơ cá nhân. Tab trùng lặp "Tất Cả Sự Kiện" đã được loại bỏ hoàn toàn nhằm tránh phân tán trải nghiệm người dùng.
* **REQ-ATT-15: Cổng Khám Phá Nghệ Sĩ Stars & Trang Hồ Sơ Lịch Hoạt Động (Stars & Artist Directory & Activity Timeline):**  
  Khách hàng có quyền truy cập cổng nghệ sĩ (`/stars`) trên thanh điều hướng để tra cứu tên ca sĩ, ban nhạc, diễn giả và ban tổ chức; lọc theo thể loại âm nhạc hoặc vai trò. Mỗi nghệ sĩ có trang hồ sơ chuyên biệt (`/stars/:id`) với bố cục 2 cột đồng nhất theo hệ thống thiết kế Ticketflow: cột trái là thẻ giới thiệu (ảnh đại diện tròn, huy hiệu tích xanh xác thực, thẻ vai trò Nghệ sĩ / Ban nhạc, nút theo dõi thời gian thực lưu trạng thái, tiểu sử, thể loại); cột phải là khu vực "Lịch hoạt động" theo trục thời gian (Vertical Timeline) với mốc ngày tháng chi tiết, ảnh bìa sự kiện, huy hiệu trạng thái (Đang mở bán / Đã diễn ra), giá vé khởi điểm và nút liên kết trực tiếp sang trang chi tiết sự kiện để đặt vé.
* **REQ-ATT-16: Trung Tâm Thông Báo Hộp Thư & Giới Hạn Xem Nhanh 3 Tin:**  
  Thanh điều hướng tích hợp chuông thông báo (Notification Bell). Khung xem nhanh dropdown giới hạn tối đa 3 tin nhắn gần nhất; cung cấp liên kết chuyển hướng sang giao diện đầy đủ (`/notifications`) để lọc (Tất cả / Chưa đọc / Đã đọc), tìm kiếm từ khóa, đánh dấu tất cả đã đọc hoặc xóa toàn bộ hộp thư.
* **REQ-ATT-17: Quản Lý Hồ Sơ Cá Nhân, Ảnh Đại Diện & Đổi Mật Khẩu (User Profile, Avatar & Password Management):**  
  Người dùng có quyền cập nhật thông tin cá nhân (Họ tên, Số điện thoại, Ảnh đại diện Avatar qua file tải lên hoặc đường dẫn ảnh URL, và Mô tả tiểu sử cá nhân) qua `PUT /api/auth/profile`. Ảnh đại diện được hiển thị đồng bộ trên thanh điều hướng, banner trang cá nhân và các thẻ hoạt động. Người dùng có quyền thay đổi mật khẩu đăng nhập an toàn qua `PUT /api/auth/password` (yêu cầu mật khẩu hiện tại và mật khẩu mới tối thiểu 8 ký tự gồm chữ và số).
* **REQ-ATT-18: Đa Ngôn Ngữ & Chế Độ Giao Diện (i18n & Theme Mode):**  
  Hỗ trợ chuyển đổi ngôn ngữ song ngữ Tiếng Việt (VI) và Tiếng Anh (EN); chuyển đổi giao diện Sáng (Light) và Tối (Dark) tuân thủ tiêu chuẩn tương phản WCAG 2.1 AA.
* **REQ-ATT-19: Báo Cáo Vi Phạm & Khiếu Nại Sự Kiện (Attendee Report Engine):**  
  Người dùng và khán giả mua vé có quyền gửi báo cáo phản ánh sự kiện hoặc ban tổ chức có dấu hiệu lừa đảo, thông tin sai lệch, giá vé gian lận, nội dung phản cảm, vi phạm bản quyền hoặc vi phạm chính sách sàn thông qua nút "Báo cáo sự kiện" trên trang chi tiết sự kiện và trang "Vé của tôi". Báo cáo kèm phân loại lý do và mô tả chi tiết được chuyển thẳng đến Trung tâm Điều hành Quản trị viên (Admin) để thẩm định và xử lý.
* **REQ-ATT-20: Cổng Bảng Tin & Xem Bài Đăng Độc Quyền Dành Cho Khách Hàng (Public Event News & Reader-Only Feed):**  
  Khách hàng và người tham dự có quyền truy cập chuyên trang Tin Tức (`/news`) từ thanh điều hướng chính để đón đọc các bài viết, cẩm nang tham dự concert, kinh nghiệm mua vé sớm Presale, thông báo lịch trình và hướng dẫn an toàn từ Ban tổ chức và Quản trị viên sàn:
  1. **Trải nghiệm đọc tin thuần túy & Tối giản (Dedicated Minimalist Reader Interface):** Trang `/news` trên cổng người dùng được thiết kế chuyên biệt chỉ để xem và đọc bài viết, loại bỏ toàn bộ các nút tạo bài viết hoặc chỉnh sửa/xóa, đồng thời loại bỏ toàn bộ thanh tag danh mục rườm rà phía trên và các nhãn phụ bên dưới để giao diện thoáng đãng, tập trung tối đa vào hình ảnh đại diện và tiêu đề bài viết. (Việc phân loại, khởi tạo, biên tập bài viết được quản lý tập trung tại Studio Ban tổ chức và Admin Console).
  2. **Bố cục lưới 2 cột ngang chuẩn phong cách Ticketbox (2-Column Horizontal Card Feed Grid):**  
     - Hiển thị theo lưới 2 cột ngang đối xứng trên màn hình desktop/tablet (`grid-template-columns: repeat(2, 1fr)`) và tự động co giãn 1 cột trên điện thoại.
     - **Thẻ tin tức dạng hàng ngang cân đối (Horizontal Item with Centered Content):**
       - Khung ảnh poster bên trái (tỉ lệ 16:9 landscape, kích thước chuẩn 230x130px) tích hợp huy hiệu thương hiệu bo tròn `ticketflow` màu xanh ngọc ở góc trên bên trái và biểu tượng mũi tên mở chéo tròn (`↗`) ở góc trên bên phải.
       - Cột nội dung bên phải gồm tiêu đề bài viết in đậm nổi bật (cỡ chữ 1.075rem, font-weight 600, tối đa 3 dòng), canh giữa trục dọc so với ảnh thumbnail, không bị che khuất bởi các nhãn tag phụ rườm rà.
       - Đường phân cách ngang trang nhã (`border-bottom`) ngăn cách nhã nhặn giữa các dòng bài viết, hỗ trợ hiệu ứng phóng to ảnh nhẹ (`scale: 1.06`) và đổi màu tiêu đề sang tông xanh lam sáng (`#38bdf8`) khi rê chuột.
  3. **Tìm kiếm tức thời:** Tích hợp ô tìm kiếm bài viết trực quan tại banner đầu trang hỗ trợ tra cứu nhanh theo từ khóa tiêu đề hoặc nội dung.
  4. **Cửa sổ đọc bài tương tác (Interactive Modal Reader):** Khi nhấp vào bài viết, mở cửa sổ đọc bài chi tiết (`/news/:id`), bảo vệ an toàn XSS tuyệt đối cho nội dung văn bản, tự động tăng số lượt xem (`views_count`), hiển thị đầy đủ thông tin chuyên mục, tác giả, ngày đăng, tích hợp nút sao chép chia sẻ và nút chuyển hướng trực tiếp sang trang chi tiết sự kiện liên quan để đặt vé.
  5. **Tính đồng nhất hệ thống (Design Consistency):** Đồng bộ hoàn toàn với thanh điều hướng `AttendeeLayout`, thanh breadcrumbs điều hướng (`Trang chủ / Tin Tức`), và tương thích 100% với cả 2 chế độ giao diện Sáng (Light) và Tối (Dark).

---

### 2.2. Vai trò 2: Ban Tổ Chức Sự Kiện (Event Organizer)

* **REQ-ORG-01: Tài khoản Do Admin Cấp Phát & Xác Thực An Toàn:**  
  Tài khoản Ban tổ chức được khởi tạo hoặc phê duyệt bởi Quản trị viên sàn (`ADMIN`). Xác thực Dual-Token nghiêm ngặt, cách ly tuyệt đối khỏi không gian điều hành Admin.
* **REQ-ORG-02: Cách Ly Dữ Liệu Đa Người Thuê (Multi-Tenancy Isolation):**  
  Mỗi Ban tổ chức sở hữu một không gian dữ liệu riêng biệt theo `account_id` / `user_id`. Backend cưỡng chế kiểm tra quyền sở hữu đối với mọi truy vấn và thao tác trên sự kiện, hạng vé, đơn hàng, người tham dự và doanh thu. Tuyệt đối không thể đọc hay sửa đổi dữ liệu của Ban tổ chức khác thông qua tham số ID.
* **REQ-ORG-03: Trình Soạn Thảo Sự Kiện Dạng Blog & Upload PDF:**  
  Biên tập trang giới thiệu sự kiện theo dạng khối nội dung linh hoạt; tải lên hình ảnh minh họa (PNG, JPEG, WebP) và các tệp tài liệu PDF đính kèm (Brochure, hướng dẫn, tài liệu diễn giả) vào kho lưu trữ an toàn.
* **REQ-ORG-04: Thiết Lập Vị Trí Tỉnh/Thành & Gắn Thẻ Chủ Đề (Tags):**  
  Chọn Tỉnh/Thành phố tổ chức từ danh mục 15 tỉnh/thành chuẩn hóa để kết nối thuật toán tính cự ly; gắn thẻ chủ đề (TECH, MUSIC, WORKSHOP, BUSINESS, SPORTS, ART...) phục vụ bộ máy gợi ý.
* **REQ-ORG-05: Quản Lý Đa Hạng Vé & Khóa Bảo Toàn Kế Toán:**  
  Tạo, cập nhật nhiều hạng vé (Standard, VIP, Early Bird, Free, Donation) với giá tiền, số lượng vé mở bán, giới hạn mua tối thiểu/tối đa trên một đơn. Khi một hạng vé đã phát sinh đơn hàng hoặc có vé đã cấp, hệ thống khóa cứng không cho phép xóa hạng vé đó (HTTP 409 Conflict) nhằm bảo toàn số liệu kế toán.
* **REQ-ORG-06: Cấu Hình Chính Sách Hoàn Hủy Vé Linh Hoạt:**  
  Thiết lập chính sách hoàn tiền cho từng sự kiện lưu trong trường `refund_policy`: Cho phép hoàn tiền hay không (`allow_refund`), Số ngày tối đa được hủy sau khi mua (`max_days_after_purchase`), Số ngày tối thiểu phải hủy trước ngày diễn ra sự kiện (`min_days_before_event`), Tỷ lệ hoàn tiền (`refund_percentage`, ví dụ 100% hoặc 90%).
* **REQ-ORG-07: Phát Hành & Quản Lý Mã Khuyến Mãi (Promos Full CRUD):**  
  Tạo, xem danh sách, cập nhật thông tin và xóa mã khuyến mãi. Tự động chuẩn hóa viết hoa mã voucher khi tạo và cập nhật, kiểm soát số lượt dùng tối đa (`max_uses`) và ngày hết hạn.
* **REQ-ORG-08: Quản Lý Vòng Đời Sự Kiện:**  
  Chuyển đổi trạng thái sự kiện: Nháp nội bộ (`DRAFT`), Mở bán chính thức (`LIVE`), Tạm dừng bán (`PAUSED`), Hủy sự kiện (`CANCELLED`), Lưu trữ kết thúc (`ARCHIVED`). Khi xóa hoặc hủy sự kiện đã bán vé, hệ thống kích hoạt luồng hoàn tiền 100% cho người mua và vô hiệu hóa vé, đồng thời áp dụng xóa mềm (`deleted_at = NOW()`) để bảo toàn lịch sử kế toán.
* **REQ-ORG-09: Quản Lý Khách Mời & Danh Sách Người Tham Dự (Attendees Full CRUD):**  
  Ban tổ chức có thể trực tiếp cấp vé khách mời danh dự/diễn giả (`POST /api/events/:id/attendees`), tra cứu danh sách người tham dự, cập nhật thông tin họ tên, email (`PUT /api/events/:id/attendees/:attendeeId`), và thu hồi hoặc hủy vé người tham dự (`DELETE /api/events/:id/attendees/:attendeeId`).
* **REQ-ORG-10: Xuất Danh Sách Người Tham Dự & Doanh Thu Ra File CSV (UTF-8 BOM):**  
  Tải xuống danh sách khách tham dự (STT, Mã vé định danh, Họ tên, Email, Hạng vé, Trạng thái vé) và báo cáo doanh thu bán vé định dạng CSV hỗ trợ tiền tố UTF-8 BOM (`\uFEFF`) chuẩn hiển thị tiếng Việt có dấu trên Microsoft Excel. Loại bỏ cột vị trí ghế chi tiết để nhất quán với nguyên tắc Open Seating.
* **REQ-ORG-11: Báo Cáo Phân Tích Sự Kiện Độc Quyền (Event Analytics Dashboard):**  
  Dashboard phân tích số liệu theo phạm vi sự kiện (Event-Scoped Analytics):
  1. **Chỉ số kinh doanh cốt lõi (KPIs):** Doanh thu gộp thực tế (Gross GMV), Số lượt mua vé (Orders Count), Tổng số vé phát hành & Tỷ lệ lấp đầy (%), Giá trị đơn hàng trung bình (AOV).
  2. **Biểu đồ đường (Line Chart):** Số lượt mua vé theo thời gian (theo ngày), thể hiện xu hướng đặt vé với tooltip tương tác.
  3. **Biểu đồ cột (Grouped Bar Chart):** Thống kê số lượng từng hạng vé tiêu thụ theo ngày với bảng màu trực quan.
  4. **Bảng thống kê chi tiết theo ngày:** Bảng số liệu tổng hợp Ngày, Số lượt mua, Chi tiết từng hạng vé, Tổng vé và Doanh thu trong ngày, hỗ trợ bộ lọc (7 ngày, 14 ngày, 30 ngày, Toàn thời gian).
* **REQ-ORG-12: Quản Lý Bài Đăng & Bảng Tin Sự Kiện Đa Khối Nội Dung (Organizer News & Announcements Multi-Block Full CRUD):**  
  Ban tổ chức sở hữu không gian quản lý bài viết và bảng tin chuyên biệt ngay trong Studio Ban tổ chức (`/organizer` - tab "Bài Đăng & Tin Tức" và sub-tab "Bài đăng sự kiện" tại trang chi tiết sự kiện). Cho phép Ban tổ chức xem danh sách các bài viết do chính mình khởi tạo (`GET /api/news/my`), tạo mới bài đăng (`POST /api/news`) gắn liền với sự kiện hoặc thông báo chung của đơn vị tổ chức, chỉnh sửa tiêu đề, tóm tắt, nội dung, chuyên mục, ảnh bìa (`PUT /api/news/:id`), ghim bài viết lên đầu (`is_pinned`), và xóa bài viết (`DELETE /api/news/:id`) kèm hộp thoại xác nhận an toàn (`ConfirmModal`).  
  **Đặc biệt - Hỗ trợ các cụm khối nội dung đa dạng đồng nhất với quy trình tạo sự kiện (`EventBlocksSection`):**  
  Trình soạn thảo bài viết của Ban tổ chức hỗ trợ khởi tạo, tùy chỉnh, sắp xếp vị trí (Lên/Xuống) và xóa bỏ 4 cụm khối nội dung chuyên sâu:
  1. **Đoạn văn bản (Paragraph / Rich Text block):** Tiêu đề đoạn và nội dung văn bản chi tiết, hỗ trợ định dạng và tự động co giãn.
  2. **Đoạn lịch trình chi tiết (Schedule / Timeline block):** Tiêu đề khối lịch trình (Agenda), danh sách các mốc thời gian kèm giờ (`time`), tiêu đề hoạt động (`title`), và mô tả chi tiết (`desc`), tích hợp bộ xem trước trực quan (Live Timeline Preview) ngay trong biểu mẫu.
  3. **Đoạn hình ảnh / sơ đồ minh họa (Media / Image block):** Tiêu đề ảnh/sơ đồ, tải ảnh lên từ máy (`ImageUploader`), hoặc nhập URL ảnh công khai, kèm hộp chú thích/hướng dẫn (Caption).
  4. **Tệp tài liệu đính kèm (PDF Document block / `pdf_attachments`):** Tiêu đề tài liệu, tên file (`.pdf`), đường dẫn tải về/xem trực tuyến, mô tả lưu ý và dung lượng tệp (`size`), hỗ trợ xem trước và cấp nút "Tải về / Xem PDF" trực tiếp cho người đọc.
  Toàn bộ các khối nội dung được lưu trữ bền vững dưới dạng `blocks` (JSONB) và `pdf_attachments` (JSONB) trong cơ sở dữ liệu `news_posts`, hiển thị tương thích hoàn toàn cho khách hàng khi đón đọc bài viết tại cổng Tin Tức (`/news`) cũng như cửa sổ xem trước (Preview Modal) của Ban tổ chức. Hệ thống cưỡng chế kiểm tra quyền sở hữu đa người thuê (Multi-Tenancy): Ban tổ chức chỉ có quyền sửa đổi hoặc xóa bài viết do tài khoản của mình tạo ra (hoặc bởi Quản trị viên sàn `ADMIN`).
* **REQ-ORG-15: Gửi Báo Cáo Vi Phạm & Khiếu Nại Lên Admin (Organizer Report Engine):**  
  Ban tổ chức được trang bị công cụ báo cáo trực tiếp lên Quản trị viên sàn thông qua nút "Báo Cáo Sự Cố" tại Studio Ban tổ chức và danh sách người tham dự. Hỗ trợ phản ánh người tham dự có dấu hiệu gian lận/đầu cơ, sự cố kỹ thuật hệ thống hoặc khiếu nại liên quan đến doanh thu và chính sách vận hành.
* **REQ-ORG-16: Quản Lý Hồ Sơ Ban Tổ Chức, Ảnh Đại Diện Thương Hiệu & Mô Tả Giới Thiệu (Organizer Profile Customization: Avatar & Bio Description):**  
  Ban tổ chức có toàn quyền tùy biến hồ sơ đơn vị tổ chức tại trang cá nhân (`/profile`):
  1. **Ảnh đại diện / Logo thương hiệu (`avatar_url`):** Hỗ trợ xem trước trực quan, cho phép tải ảnh lên thông qua `ImageUploader` (tỷ lệ vuông 1:1, nén tối ưu WebP) hoặc dán đường dẫn ảnh công khai trực tiếp từ web, hỗ trợ nút gỡ ảnh nhanh.
  2. **Tên thương hiệu & Thông tin liên hệ:** Cập nhật Tên Ban tổ chức / Thương hiệu đại diện, Email liên hệ, và Số điện thoại di động Việt Nam hợp lệ.
  3. **Mô tả & Giới thiệu Ban Tổ Chức (`description`):** Khung văn bản chuyên dụng hỗ trợ tối đa 1.000 ký tự kèm bộ đếm ký tự thời gian thực, cho phép giới thiệu chi tiết về năng lực tổ chức sự kiện, phong cách nghệ thuật, lịch sử các concert/workshop từng tổ chức và tôn chỉ hoạt động. Thông tin mô tả được đồng bộ vào bảng `users` và `organizers`, hiển thị trên trang hồ sơ và các sự kiện của đơn vị.
  4. **Hiển thị nhất quán & Tích hợp điều hướng:** Avatar và tóm tắt giới thiệu được hiển thị trên banner đầu trang hồ sơ cá nhân (`.profile-header-banner`) và biểu tượng avatar tròn (`.nav-user-avatar`) trên thanh điều hướng Studio Ban tổ chức cũng như thanh điều hướng toàn sàn.

---

### 2.3. Vai trò 3: Quản Trị Viên Sàn (Platform Admin)

* **REQ-ADM-01: Bảng Điều Khiển Quản Trị Tối Cao & Phân Tích Thực Tế (Executive Admin Analytics Dashboard):**  
  Cung cấp trung tâm chỉ huy dữ liệu toàn sàn (`AdminAnalyticsDashboard.jsx`), tích hợp 4 hệ thống biểu đồ đồ họa SVG trực quan và bộ chỉ số KPI điều hành chuyên sâu dựa trên số liệu giao dịch thực tế từ PostgreSQL:
  1. **Biểu đồ cột (Bar Chart) - Thống kê số sự kiện theo tháng:** Trực quan hóa số lượng sự kiện tạo mới theo chu kỳ tháng (phân nhóm sự kiện đang mở bán Live vs Bản nháp/Đã kết thúc) kèm tỷ lệ tăng trưởng.
  2. **Biểu đồ đường (Line Chart) - Tăng trưởng số người dùng đăng ký ứng dụng:** Đường xu hướng thể hiện số lượng tài khoản đăng ký mới theo tháng, phân rã theo vai trò (`ATTENDEE`, `ORGANIZER`, `ADMIN`) và đường lũy kế tổng người dùng.
  3. **Biểu đồ tròn / Donut (Donut Chart) - Cơ Cấu Hạng Vé & Phân Khúc Đơn Hàng Thực Tế:** Phân bổ tỷ trọng các đơn hàng và hạng vé thực tế trên sàn (Vé VIP, Vé Tiêu chuẩn, Vé Miễn phí 0đ, Vé Tài trợ/Đóng góp); tính toán chính xác tổng tiền ký quỹ đang giữ (`total_escrow_holding`) và doanh thu hoa hồng sàn thực tế thu được (5% GMV). **Loại bỏ hoàn toàn các số liệu gói hội viên Premium/MRR giả lập.**
  4. **Biểu đồ cột ngang (Horizontal Bar Chart) - Số lượt mua vé của từng sự kiện:** Thống kê chi tiết từng sự kiện với số lượt mua vé, số lượng vé đã bán/tổng sức chứa, tỷ lệ lấp đầy (%) và tổng doanh thu gộp; hỗ trợ sắp xếp theo Lượt mua, Vé bán hoặc Doanh thu.
  5. **Bảng số liệu ngữ nghĩa & Tiêu chuẩn giao diện hiện đại:** Chế độ chuyển đổi sang Bảng số liệu chi tiết (`<table>` ngữ nghĩa với `caption`, `th scope="col"`, `th scope="row"`), đồ họa vector SVG, tooltip tương tác phản hồi tức thời.
* **REQ-ADM-02: Khởi Tạo & Phê Duyệt Tài Khoản Ban Tổ Chức:**  
  Duyệt yêu cầu nâng cấp tài khoản hoặc trực tiếp tạo mới tài khoản `ORGANIZER` sau khi đã thẩm định pháp lý đơn vị tổ chức.
* **REQ-ADM-03: Điều Phối Hoàn Tiền Hàng Loạt (Mass Refund Orchestration):**  
  Khi sự kiện bị hủy bỏ hoặc Ban tổ chức vi phạm chính sách, Admin có thẩm quyền kích hoạt lệnh Hoàn tiền Hàng loạt qua giao diện Admin và API `POST /api/admin/events/:id/mass-refund`. Hệ thống duyệt qua tất cả đơn hàng `COMPLETED` của sự kiện, hoàn trả 100% số tiền, cập nhật trạng thái `REFUNDED`, thu hồi vé và ghi vết kiểm toán. Giao diện hiển thị rõ số đơn bị ảnh hưởng, số tiền hoàn thành công, số tiền chờ xử lý và thất bại. Thao tác hoàn tiền đảm bảo tính lũy đẳng (idempotent), không gây hoàn tiền trùng lặp khi kích hoạt nhiều lần.
* **REQ-ADM-05: Xuất Báo Cáo Kiểm Toán Tài Chính (Audit Financial Reports CSV):**  
  Công cụ xuất file CSV (UTF-8 BOM) báo cáo tài chính toàn sàn theo chu kỳ (Chi tiết mã đơn, mã sự kiện, người mua, doanh thu gộp, phí hoa hồng sàn, mã tham chiếu cổng thanh toán, trạng thái hoàn tiền).
* **REQ-ADM-06: Khóa & Tạm Ngưng Tài Khoản Tức Thời (Instant Account Suspension):**  
  Phân định rõ ràng giữa Tạm ngưng hoạt động (`is_suspended = true`) và Xóa tài khoản (`deleted_at`). Khi Admin bấm khóa tài khoản, hệ thống cập nhật `is_suspended = true`, ngay lập tức thu hồi phiên làm việc, từ chối mọi yêu cầu API tiếp theo với mã HTTP 401 `AUTH_TOKEN_INVALID`.
* **REQ-ADM-07: Thẩm Quyền Can Thiệp Khẩn Cấp:**  
  Quyền tra cứu chi tiết mọi đơn hàng trên toàn sàn để bảo vệ người tiêu dùng, gỡ bỏ hoặc chuyển trạng thái `CANCELLED` các sự kiện vi phạm pháp luật.
* **REQ-ADM-08: Quản Lý Người Dùng Toàn Sàn & Giới Hạn Quyền Phân Quyền Quản Trị (User Management & Privilege Escalation Defense):**  
  Quản trị viên có thẩm quyền: tạo mới người dùng (`POST /api/admin/users`), xem danh sách (`GET /api/admin/users`), chỉnh sửa thông tin họ tên, email, số điện thoại (`PUT /api/admin/users/:id`), chuyển đổi vai trò giữa Khách mua vé và Ban tổ chức (`PUT /api/admin/users/:id/role`), tạm ngưng/mở lại tài khoản (`POST /api/admin/users/:id/toggle-status`) và xóa mềm tài khoản (`DELETE /api/admin/users/:id`).  
  **Quy tắc bất biến chống leo thang đặc quyền (Anti-Privilege Escalation):** Quản trị viên sàn **TUYỆT ĐỐI KHÔNG CÓ QUYỀN** phân quyền hoặc chỉ định người dùng khác làm Quản trị viên (`ADMIN`), và không được phép tạo tài khoản mới mang vai trò `ADMIN`. Giao diện bảng điều khiển quản trị chỉ cho phép lựa chọn và chuyển đổi giữa 2 vai trò: Khách Mua Vé (`ATTENDEE`) và Ban Tổ Chức (`ORGANIZER`). Bất kỳ yêu cầu API nào cố gắng gán `role = 'ADMIN'` đều bị hệ thống từ chối ngay lập tức với mã lỗi HTTP 403 Forbidden. Thao tác đối với tài khoản Admin hiện có cũng không thể bị hạ cấp hay sửa đổi vai trò bởi Admin khác.
* **REQ-ADM-09: Quản Lý Toàn Diện & Phát Thông Báo Chung Toàn Sàn (Platform Broadcast Announcements - Full CRUD):**  
  Admin có toàn quyền: tạo mới (`POST /api/admin/announcements`), xem danh sách (`GET /api/admin/announcements`), chỉnh sửa thông báo (`PUT /api/admin/announcements/:id`) và xóa thông báo (`DELETE /api/admin/announcements/:id`). Hỗ trợ phát thông báo tới `ALL` (Toàn bộ người dùng), `ORGANIZER` (Chỉ Ban tổ chức) hoặc `ATTENDEE` (Chỉ Khách mua vé). Phân loại: `GENERAL`, `MAINTENANCE`, `POLICY`, `PROMO`. Tự động phân phối vào hộp thư in-app của đối tượng thụ hưởng và ghi nhận số lượt tiếp cận.
* **REQ-ADM-10: Phân Tách Không Gian Điều Hành Tuyệt Đối (Admin/Organizer Interface Strict Isolation):**  
  Admin hoạt động độc quyền tại Bảng điều hành Quản trị sàn (`/admin`). Nghiêm cấm Quản trị viên truy cập hoặc chuyển đổi sang giao diện Studio Ban tổ chức (`/organizer`). Trên backend, các API thao tác sự kiện của Ban tổ chức chỉ chấp nhận vai trò `ORGANIZER` sở hữu sự kiện, không gán gộp quyền Admin để tránh tình trạng can thiệp dữ liệu chéo không được kiểm soát.
* **REQ-ADM-11: Trung Tâm Tiếp Nhận & Xử Lý Báo Cáo Vi Phạm (Reports Management Console):**  
  Quản trị viên sở hữu bảng điều khiển tập trung để giám sát, thẩm định và xử lý toàn bộ báo cáo vi phạm gửi từ Khán giả (`ATTENDEE`) và Ban tổ chức (`ORGANIZER`). Hỗ trợ lọc theo trạng thái (`PENDING` - Chờ xử lý, `INVESTIGATING` - Đang xác minh, `RESOLVED` - Đã giải quyết, `DISMISSED` - Đã bác bỏ), phân loại vai trò người gửi, đối tượng bị phản ánh và từ khóa tìm kiếm. Admin có quyền cập nhật trạng thái xử lý, lưu vết ghi chú kiểm toán và thực thi các biện pháp chế tài kịp thời (cảnh báo, khóa sự kiện vi phạm hoặc tạm ngưng tài khoản gian lận).

---

## 3. MÁY TRẠNG THÁI & QUY TẮC CHUYỂN DỊCH (STATE MACHINES)

### 3.1. Máy Trạng Thái Đơn Hàng & Thanh Toán (Order & Payment State Machine)

```
                     [ Khởi tạo đơn giữ chỗ 15 phút ]
                                    |
                                    v
                              +-----------+
                              | RESERVED  | (Payment: UNPAID)
                              +-----------+
                               /    |    \
     Quá hạn 15 phút          /     |     \  Đơn 0 đồng (Free / 100% Promo)
     không thanh toán        /      |      \ (Hoàn tất tức thì)
                            v       |       v
                     +-----------+  |  +-----------+
                     |  EXPIRED  |  |  | COMPLETED | (Payment: NO_PAYMENT_REQUIRED)
                     +-----------+  |  +-----------+
                                    |        |
             Bắt đầu thanh toán     |        | Khách yêu cầu hoàn vé hợp lệ
             (Chuyển sang cổng online)       | hoặc Admin kích hoạt Mass Refund
                                    v        |
                           +-----------------+
                           | PENDING_PAYMENT | (Payment: UNPAID)
                           +-----------------+
                                /         \
       Webhook thanh toán thành công       Thanh toán thất bại / Hết hạn
                              v             v
                       +-----------+  +-----------+
                       | COMPLETED |  | CANCELLED | (Payment: FAILED / CANCELLED)
                       +-----------+  +-----------+
                             |
                   Hoàn tiền thành công
                             v
                       +-----------+
                       | REFUNDED  | (Payment: REFUNDED)
                       +-----------+
```

| Trạng Thái Ban Đầu | Hành Động / Sự Kiện | Điều Kiện Ràng Buộc | Trạng Thái Kế Tiếp | Trạng Thái Thanh Toán | Hành Vi Kèm Theo Của Hệ Thống |
| :--- | :--- | :--- | :--- | :--- | :--- |
| *(None)* | Tạo đơn giữ chỗ | Kho vé khả dụng $\ge$ số lượng đặt; Token hàng đợi hợp lệ. | `RESERVED` | `UNPAID` | Trừ kho vé trong Transaction; Bật đồng hồ 15 phút; Gán `reserved_until = NOW() + 15m`. |
| `RESERVED` | Duyệt đơn 0 đồng | Tổng tiền thanh toán `total == 0`. | `COMPLETED` | `NO_PAYMENT_REQUIRED` | Bỏ qua cổng thanh toán; Phát hành vé điện tử `ACTIVE` & mã QR vector SVG ngay lập tức. |
| `RESERVED` | Nhấp thanh toán | Tổng tiền `total > 0`; thời gian hiện tại $\le$ `reserved_until`. | `PENDING_PAYMENT` | `UNPAID` | Sinh URL thanh toán trực tuyến hoặc Sandbox Adapter URL; giữ nguyên hạn 15 phút. |
| `RESERVED` | Quá hạn 15 phút | Thời gian hiện tại > `reserved_until` và chưa thanh toán. | `EXPIRED` | `EXPIRED` | Worker tự động cộng trả lại số lượng vé vào kho; phục hồi lượt dùng voucher; bắn Restock Alert. |
| `PENDING_PAYMENT` | Webhook thanh toán thành công | Cổng thanh toán gửi tín hiệu kèm chữ ký số xác thực hợp lệ; số tiền khớp. | `COMPLETED` | `PAYMENT_RECEIVED` | Xác nhận thanh toán thành công; phát hành vé `ACTIVE` và mã QR SVG; cộng doanh thu vào ký quỹ. |
| `PENDING_PAYMENT` | Thanh toán thất bại / Hủy | Cổng thanh toán báo lỗi hoặc khách chủ động hủy giao dịch. | `CANCELLED` | `FAILED` | Cộng hoàn trả vé vào kho; phục hồi lượt dùng mã giảm giá. |
| `COMPLETED` | Khách yêu cầu hoàn vé | Thỏa mãn cấu hình hoàn vé của sự kiện (Số ngày sau mua & Trước sự kiện). | `REFUNDED` | `REFUNDED` | Gọi API cổng thanh toán hoàn tiền; thu hồi vé sang `CANCELLED`; trừ số dư ký quỹ; cộng trả kho vé. |
| `COMPLETED` | Admin Mass Refund | Sự kiện bị hủy bỏ (`CANCELLED`). | `REFUNDED` | `REFUNDED` | Hoàn tiền 100% tự động; vô hiệu hóa toàn bộ vé đã cấp sang `CANCELLED`; **không cộng trả kho vé vì sự kiện đã hủy**. |

---

### 3.2. Máy Trạng Thái Vòng Đời Sự Kiện (Event Lifecycle State Machine)

```
+-------+   Xuất bản chính thức   +------+   Tạm ngưng bán   +--------+
| DRAFT | ---------------------> | LIVE | <---------------> | PAUSED |
+-------+                         +------+                   +--------+
    |                                |
    | Xóa nháp (chưa bán vé)         | Hủy sự kiện / Vi phạm
    v                                v
+---------+                    +-----------+
| DELETED |                    | CANCELLED | (Kích hoạt luồng Hoàn tiền 100%)
+---------+                    +-----------+
                                     |
                                     | Sự kiện kết thúc an toàn
                                     v
                               +-----------+
                               | ARCHIVED  | (Lưu trữ lịch sử)
                               +-----------+
```

| Trạng Thái | Mô Tả Nghiệp Vụ | Quyền Hạn Khách Hàng | Quyền Hạn Ban Tổ Chức | Hành Vi Hệ Thống |
| :--- | :--- | :--- | :--- | :--- |
| `DRAFT` | Sự kiện đang trong giai đoạn soạn thảo nội bộ. | Không nhìn thấy trên sàn công khai. | Toàn quyền chỉnh sửa thông tin, giá vé, xóa nháp. | Chưa mở bán, không có đơn hàng. |
| `LIVE` | Sự kiện đang mở bán vé công khai trên toàn sàn. | Xem thông tin, đặt vé giữ chỗ, thanh toán trực tuyến. | Theo dõi doanh thu, cập nhật nội dung cơ bản (khóa sửa giá/xóa vé đã bán). | Kiểm tra kho vé, xử lý đơn hàng. |
| `PAUSED` | Sự kiện tạm thời ngưng bán vé để điều chỉnh. | Xem thông tin sự kiện nhưng nút đặt vé bị khóa. | Điều chỉnh số lượng vé mở bán hoặc lịch trình. | Tạm dừng tiếp nhận đơn giữ chỗ mới. |
| `CANCELLED` | Sự kiện bị hủy bỏ do bất khả kháng hoặc vi phạm. | Không thể mua vé; nhận thông báo và hoàn tiền 100%. | Khóa mọi thao tác mở bán. | Kích hoạt nghĩa vụ hoàn tiền 100%, vô hiệu hóa vé, khóa kho vé vĩnh viễn. |
| `ARCHIVED` | Sự kiện đã diễn ra thành công và kết thúc. | Xem lại vé đã mua trong mục lịch sử. | Xem báo cáo tổng kết doanh thu trên Studio. | Khóa bán vé, bảo toàn số liệu kế toán. |

---

### 3.3. Máy Trạng Thái Vé Tham Dự (Attendee Ticket State Machine)

```
                   [ Xuất vé sau khi đơn hàng COMPLETED ]
                                     |
                                     v
                               +-----------+
                               |  ACTIVE   | (Vé hợp lệ, sẵn sàng sử dụng)
                               +-----------+
                                     |
                                     | Đơn hàng bị hoàn vé
                                     | hoặc sự kiện bị hủy
                                     v
                               +-----------+
                               | CANCELLED | (Mã vé & QR bị thu hồi)
                               +-----------+
```

* **Quy tắc an ninh mã QR & Chính sách vé không chuyển nhượng:**
  - Vé ở trạng thái `ACTIVE` là vé hợp lệ và sẵn sàng sử dụng để quét mã QR check-in tại cổng sự kiện.
  - Hệ thống không hỗ trợ chuyển nhượng vé thứ cấp (Non-transferable). Thông tin vé gắn liền với danh tính người tham dự đã đăng ký ban đầu nhằm chống đầu cơ vé và phe vé chợ đen.
  - Vé đã bị hủy (`CANCELLED`) do hoàn tiền hoặc sự kiện bị hủy thì mã QR bị thu hồi/vô hiệu hóa vĩnh viễn, không thể sử dụng hay hoàn tiền lại.

---

## 4. TỪ ĐIỂN DỮ LIỆU & LƯỢC ĐỒ CƠ SỞ DỮ LIỆU POSTGRESQL

```
+---------------------------------------------------------------------------------------------------+
|                                 SƠ ĐỒ QUAN HỆ THỰC THỂ TICKETFLOW                                  |
+---------------------------------------------------------------------------------------------------+
|  users (1) --------< events (N) --------< ticket_tiers (N)                                        |
|    |                   |                       |                                                  |
|    |                   |                       |                                                  |
|    |                   +-------< escrow_accounts (1)                                              |
|    |                   |                                                                          |
|    +-------------------+-------< orders (N) -------< order_items (N)                              |
|    |                               |                      |                                       |
|    |                               +----------------------v--< attendees (N)                      |
|    |                                                                                              |
|    +--< notifications (N)                                                                         |
|    +--< announcements (N)                                                                         |
+---------------------------------------------------------------------------------------------------+
```

### 4.1. Bảng `users` (Quản Lý Tài Khoản & Phân Quyền)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Định danh người dùng duy nhất. |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | Tên người dùng. |
| `last_name` | `VARCHAR(100)` | `NULL` | Họ và tên đệm. |
| `email` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | Địa chỉ email đăng nhập (chuẩn hóa viết thường). |
| `password` | `VARCHAR(255)` | `NOT NULL` | Chuỗi băm mật khẩu bảo mật (Bcrypt salt rounds $\ge 10$). |
| `role` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'ATTENDEE'` | Vai trò: `'ATTENDEE'`, `'ORGANIZER'`, `'ADMIN'`. |
| `phone` | `VARCHAR(20)` | `NULL` | Số điện thoại liên lạc. |
| `account_id` | `BIGINT` | `NULL` | Định danh nhóm tài khoản Ban tổ chức (Tenant ID). |
| `is_suspended` | `BOOLEAN` | `DEFAULT FALSE` | Cờ tạm ngưng tài khoản (Thu hồi phiên ngay lập tức nếu true). |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm xóa mềm tài khoản. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm khởi tạo tài khoản. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm cập nhật thông tin gần nhất. |

### 4.2. Bảng `events` (Quản Lý Sự Kiện)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Định danh sự kiện duy nhất. |
| `user_id` / `account_id` | `BIGINT` | `NOT NULL` | Khóa ngoại xác định Ban tổ chức sở hữu sự kiện (Tenant Isolation). |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề tên sự kiện. |
| `description` | `TEXT` | `NULL` | Nội dung mô tả sự kiện (Đã lọc sạch mã độc XSS). |
| `blog_content` | `JSONB` | `DEFAULT '[]'::jsonb` | Mảng các khối nội dung blog đa phương tiện. |
| `pdf_attachments`| `JSONB` | `DEFAULT '[]'::jsonb` | Danh sách tài liệu PDF đính kèm (URL, tên file, kích thước). |
| `province_code` | `VARCHAR(10)` | `NOT NULL` | Mã tỉnh/thành phố tổ chức (HN, HCM, DN, v.v.). |
| `location_name` | `VARCHAR(255)` | `NOT NULL` | Tên địa điểm tổ chức cụ thể. |
| `tags` | `TEXT[]` | `DEFAULT '{}'` | Mảng các thẻ chủ đề phục vụ gợi ý (TECH, MUSIC, v.v.). |
| `start_date` / `starts_at`| `TIMESTAMPTZ` | `NOT NULL` | Thời điểm bắt đầu diễn ra sự kiện. |
| `end_date` / `ends_at` | `TIMESTAMPTZ` | `NOT NULL` | Thời điểm kết thúc sự kiện. |
| `status` | `VARCHAR(20)` | `DEFAULT 'DRAFT'` | Trạng thái: `'DRAFT'`, `'LIVE'`, `'PAUSED'`, `'CANCELLED'`, `'ARCHIVED'`. |
| `refund_policy` | `JSONB` | `NOT NULL` | Cấu hình hoàn vé: `{ "allow_refund": true, "max_days_after_purchase": 3, "min_days_before_event": 3, "refund_percentage": 100 }`. |
| `commission_rate`| `NUMERIC(4,2)` | `DEFAULT 5.00` | Tỷ lệ hoa hồng sàn tính trên sự kiện (% gộp, mặc định 5%). |
| `cover` | `TEXT` | `NULL` | Đường dẫn hoặc URL công khai ảnh đại diện sự kiện (Poster/Thumbnail) lưu trữ trên Supabase Storage. |
| `banner` | `TEXT` | `NULL` | Đường dẫn hoặc URL công khai ảnh bìa ngang sự kiện (Hero Header 16:9) lưu trữ trên Supabase Storage. |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm xóa mềm sự kiện. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm đăng tải. |

### 4.3. Bảng `ticket_tiers` (Quản Lý Hạng Vé)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Định danh hạng vé duy nhất. |
| `event_id` | `BIGINT` | `NOT NULL, REFERENCES events(id)` | Khóa ngoại sự kiện sở hữu. |
| `name` / `title` | `VARCHAR(100)` | `NOT NULL` | Tên hạng vé (Standard, VIP, Early Bird, Free Pass). |
| `description` | `TEXT` | `NULL` | Quyền lợi đi kèm của hạng vé. |
| `price` | `NUMERIC(15,2)` | `NOT NULL, CHECK (price >= 0)` | Đơn giá vé (VNĐ), 0 là vé miễn phí. |
| `initial_quantity`| `INTEGER` | `NOT NULL, CHECK (initial_quantity > 0)` | Tổng số lượng vé phát hành của hạng vé. |
| `remaining_quantity`| `INTEGER`| `NOT NULL, CHECK (remaining_quantity >= 0)` | Số vé còn lại trong kho khả dụng. |
| `min_per_order` | `INTEGER` | `DEFAULT 1, CHECK (min_per_order >= 1)` | Số vé tối thiểu trong 1 đơn. |
| `max_per_order` | `INTEGER` | `DEFAULT 10, CHECK (max_per_order >= 1)` | Số vé tối đa trong 1 đơn. |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm xóa mềm hạng vé. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm tạo hạng vé. |

### 4.4. Bảng `orders` & `order_items` (Quản Lý Đơn Hàng)

#### Bảng `orders`
| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Mã đơn hàng nội bộ. |
| `public_id` | `VARCHAR(64)` | `NOT NULL, UNIQUE` | Token ngẫu nhiên tra cứu biên lai chia sẻ an toàn. |
| `short_id` | `VARCHAR(32)` | `NOT NULL` | Mã đơn hàng ngắn gọn hiển thị cho người dùng. |
| `event_id` | `BIGINT` | `NOT NULL, REFERENCES events(id)` | Khóa ngoại sự kiện. |
| `user_id` | `BIGINT` | `NULL, REFERENCES users(id)` | Khóa ngoại người đặt mua (NULL đối với khách vãng lai). |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'RESERVED'`, `'PENDING_PAYMENT'`, `'COMPLETED'`, `'EXPIRED'`, `'CANCELLED'`, `'REFUNDED'`. |
| `payment_status` | `VARCHAR(30)` | `NOT NULL` | `'UNPAID'`, `'PAYMENT_RECEIVED'`, `'NO_PAYMENT_REQUIRED'`, `'FAILED'`, `'REFUNDED'`. |
| `payment_gateway`| `VARCHAR(30)` | `NOT NULL` | `'GATEWAY_ONLINE'`, `'ONLINE_SANDBOX'`, `'FREE'`. Không chứa OFFLINE. |
| `payment_transaction_id` | `VARCHAR(255)` | `NULL` | Mã tham chiếu giao dịch cổng thanh toán. |
| `total_gross` | `NUMERIC(15,2)` | `NOT NULL, CHECK (total_gross >= 0)` | Tổng số tiền thanh toán thực tế sau chiết khấu (VNĐ). |
| `discount_amount`| `NUMERIC(15,2)` | `DEFAULT 0` | Số tiền được giảm trừ từ mã ưu đãi. |
| `total_refunded` | `NUMERIC(15,2)` | `DEFAULT 0` | Tổng số tiền thực tế đã hoàn trả. |
| `promo_code` | `VARCHAR(50)` | `NULL` | Mã giảm giá đã áp dụng. |
| `reserved_until` | `TIMESTAMPTZ` | `NOT NULL` | Thời điểm hết hạn khóa giữ chỗ 15 phút (`expires_at`). |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm khởi tạo đơn hàng. |

#### Bảng `order_items`
| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Khóa chính mục đơn hàng. |
| `order_id` | `BIGINT` | `NOT NULL, REFERENCES orders(id) ON DELETE CASCADE` | Thuộc đơn hàng nào. |
| `ticket_tier_id` | `BIGINT` | `NOT NULL, REFERENCES ticket_tiers(id)` | Hạng vé được mua. |
| `quantity` | `INTEGER` | `NOT NULL, CHECK (quantity > 0)` | Số lượng vé của hạng vé đó. |
| `price` / `unit_price` | `NUMERIC(15,2)` | `NOT NULL` | Đơn giá vé tại thời điểm đặt. |

### 4.5. Bảng `attendees` (Quản Lý Người Tham Dự & Vé Điện Tử)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Khóa chính bản ghi vé tham dự. |
| `short_id` | `VARCHAR(32)` | `NOT NULL` | Mã vé tham dự ngắn gọn. |
| `public_id` | `VARCHAR(64)` | `NOT NULL` | Mã định danh công khai của vé. |
| `order_id` | `BIGINT` | `NOT NULL, REFERENCES orders(id) ON DELETE CASCADE` | Thuộc đơn hàng nào. |
| `ticket_tier_id` | `BIGINT` | `NOT NULL, REFERENCES ticket_tiers(id)` | Thuộc hạng vé nào. |
| `event_id` | `BIGINT` | `NOT NULL, REFERENCES events(id)` | Thuộc sự kiện nào. |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | Họ tên người sử dụng vé. |
| `email` | `VARCHAR(255)` | `NOT NULL` | Email người sử dụng vé. |
| `barcode` | `VARCHAR(100)` | `NOT NULL, UNIQUE` | Chuỗi băm mã vé in vào mã QR (Format: `TKT-...`). |
| `status` | `VARCHAR(20)` | `DEFAULT 'ACTIVE'` | Trạng thái vé: `'ACTIVE'`, `'CANCELLED'`. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm phát hành vé. |

### 4.6. Bảng `escrow_accounts` & `escrow_payouts` (Sổ Cái Ký Quỹ & Doanh Thu Sự Kiện)

#### Bảng `escrow_accounts`
| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `event_id` | `BIGINT` | `PRIMARY KEY, REFERENCES events(id)` | Gắn trực tiếp với sự kiện. |
| `gross_revenue` | `NUMERIC(15,2)` | `DEFAULT 0.00` | Tổng tiền bán vé tích lũy thành công từ các đơn online. |
| `refunded_amount`| `NUMERIC(15,2)` | `DEFAULT 0.00` | Tổng tiền đã hoàn trả thực tế cho khách mua. |
| `current_balance`| `NUMERIC(15,2)` | `DEFAULT 0.00` | Số dư doanh thu ròng còn lại = `gross_revenue - refunded_amount - commission_held`. |
| `commission_held`| `NUMERIC(15,2)` | `DEFAULT 0.00` | Tiền hoa hồng sàn tạm tính (5% GMV). |
| `payout_status` | `VARCHAR(20)` | `DEFAULT 'HOLDING'` | Trạng thái quyết toán: `'HOLDING'`, `'SETTLED'`. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm cập nhật số dư gần nhất. |

### 4.7. Bảng `notifications` & `announcements`
* `notifications`: `(id BIGSERIAL PRIMARY KEY, user_id BIGINT, event_id BIGINT, type VARCHAR(50), title VARCHAR(255), message TEXT, is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMPTZ DEFAULT NOW())`.
* `announcements`: `(id BIGSERIAL PRIMARY KEY, title VARCHAR(255) NOT NULL, message TEXT NOT NULL, type VARCHAR(50) DEFAULT 'GENERAL', target_role VARCHAR(50) DEFAULT 'ALL', recipients_count INTEGER DEFAULT 0, created_by BIGINT REFERENCES users(id), created_at TIMESTAMPTZ DEFAULT NOW())`.
*(Lưu ý: Bảng `event_favorites` đã được loại bỏ hoàn toàn khỏi kiến trúc dữ liệu sàn).*

### 4.8. Bảng `event_media_assets` (Quản Lý Siêu Dữ Liệu Tệp Đám Mây Supabase Storage)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Định danh bản ghi siêu dữ liệu tệp lưu trữ. |
| `account_id` | `INTEGER` | `NOT NULL, REFERENCES accounts(id)` | Định danh tài khoản Ban tổ chức sở hữu tệp media (Tenant Isolation). |
| `event_id` | `INTEGER` | `NULL, REFERENCES events(id)` | Khóa ngoại sự kiện liên kết (NULL khi tệp được tải lên trong giai đoạn soạn thảo Draft). |
| `bucket` | `VARCHAR(100)` | `NOT NULL, DEFAULT 'event-images'` | Tên Supabase Storage bucket (`event-images`). |
| `storage_path` | `VARCHAR(500)` | `NOT NULL, UNIQUE` | Đường dẫn đối tượng lưu trữ duy nhất trên Supabase (`events/{eventId}/{subfolder}/{uuid}.webp`). |
| `public_url` | `TEXT` | `NOT NULL` | URL truy cập công khai qua Supabase CDN. |
| `media_type` | `VARCHAR(50)` | `NOT NULL` | Phân loại mục đích ảnh: `'cover'`, `'banner'`, `'blog'`, `'document'`. |
| `original_filename` | `VARCHAR(255)` | `NULL` | Tên tệp gốc khi người dùng chọn tải lên từ thiết bị. |
| `mime_type` | `VARCHAR(100)` | `NOT NULL` | Định dạng MIME sau tối ưu hóa (luôn là `image/webp` đối với hình ảnh). |
| `size_bytes` | `INTEGER` | `NOT NULL` | Kích thước tệp nhị phân sau nén tính bằng byte. |
| `width` | `INTEGER` | `NULL` | Chiều rộng điểm ảnh thực tế sau khi ép kích cỡ. |
| `height` | `INTEGER` | `NULL` | Chiều cao điểm ảnh thực tế sau khi ép kích cỡ. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm tải lên Supabase Storage thành công. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm cập nhật trạng thái tệp gần nhất. |

### 4.9. Bảng `reports` (Quản Lý Báo Cáo Vi Phạm & Khiếu Nại)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Định danh duy nhất của bản ghi báo cáo vi phạm. |
| `reporter_id` | `INTEGER` | `NULL, REFERENCES users(id)` | Khóa ngoại người gửi báo cáo (NULL đối với khách ẩn danh). |
| `reporter_name` | `VARCHAR(255)` | `NULL` | Họ tên người gửi phản ánh. |
| `reporter_email` | `VARCHAR(255)` | `NULL` | Email liên hệ nhận phản hồi kết quả xử lý. |
| `reporter_role` | `VARCHAR(50)` | `DEFAULT 'ATTENDEE'` | Vai trò người gửi: `'ATTENDEE'` hoặc `'ORGANIZER'`. |
| `target_type` | `VARCHAR(50)` | `NOT NULL` | Loại đối tượng bị phản ánh: `'EVENT'`, `'ATTENDEE'`, `'USER'`, `'SYSTEM'`. |
| `target_id` | `VARCHAR(100)` | `NULL` | Mã định danh đối tượng bị báo cáo. |
| `target_title` | `VARCHAR(255)` | `NULL` | Tiêu đề sự kiện hoặc tên đối tượng bị báo cáo. |
| `reason` | `VARCHAR(100)` | `NOT NULL` | Phân loại lý do: `'FRAUD'`, `'MISLEADING'`, `'INAPPROPRIATE'`, `'COPYRIGHT'`, `'POLICY_VIOLATION'`, `'TECHNICAL'`, `'OTHER'`. |
| `description` | `TEXT` | `NOT NULL` | Nội dung chi tiết phản ánh vi phạm (tối thiểu 5 ký tự). |
| `status` | `VARCHAR(50)` | `DEFAULT 'PENDING'` | Trạng thái xử lý: `'PENDING'`, `'INVESTIGATING'`, `'RESOLVED'`, `'DISMISSED'`. |
| `admin_notes` | `TEXT` | `NULL` | Ghi chú thẩm định và kết luận xử lý của Quản trị viên. |
| `resolved_by` | `INTEGER` | `NULL, REFERENCES users(id)` | ID Quản trị viên xử lý báo cáo. |
| `resolved_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm giải quyết hoặc bác bỏ báo cáo. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm tạo báo cáo. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Thời điểm cập nhật trạng thái gần nhất. |

### 4.10. Bảng `news_posts` (Bảng Tin Tức & Thông Báo Ban Tổ Chức)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả Chi Tiết |
| :--- | :--- | :--- | :--- |
| `id` | `BIGSERIAL` | `PRIMARY KEY` | Mã định danh duy nhất của bài viết tin tức / thông báo. |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề bài viết tin tức / thông báo. |
| `summary` | `TEXT` | `NULL` | Tóm tắt ngắn nội dung bài viết hiển thị trên danh sách. |
| `content` | `TEXT` | `NOT NULL` | Toàn văn nội dung bài viết thông báo của Ban tổ chức. |
| `category` | `VARCHAR(50)` | `DEFAULT 'ANNOUNCEMENT', NOT NULL` | Phân loại bài viết: `'ANNOUNCEMENT'`, `'SCHEDULE'`, `'PROMO'`, `'GUIDE'`, `'GENERAL'`. |
| `cover_image` | `TEXT` | `NULL` | Đường dẫn ảnh bìa bài viết (URL hoặc ảnh minh họa). |
| `event_id` | `BIGINT` | `NULL, REFERENCES events(id) ON DELETE SET NULL` | ID sự kiện liên quan (nếu là thông báo cho sự kiện cụ thể). |
| `author_id` | `BIGINT` | `NULL, REFERENCES users(id) ON DELETE SET NULL` | ID người dùng đăng bài (Ban tổ chức hoặc Quản trị viên). |
| `author_name` | `VARCHAR(150)` | `NULL` | Tên hiển thị của tác giả / đơn vị ban tổ chức đăng bài. |
| `views_count` | `INTEGER` | `DEFAULT 0` | Số lượt đọc / xem bài viết của khán giả. |
| `is_pinned` | `BOOLEAN` | `DEFAULT FALSE` | Trạng thái ghim bài viết lên đầu danh mục. |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT CURRENT_TIMESTAMP, NOT NULL` | Thời điểm đăng tải bài viết. |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT CURRENT_TIMESTAMP, NOT NULL` | Thời điểm cập nhật nội dung bài viết gần nhất. |

*Chỉ mục tối ưu hóa (Indexes):* `idx_news_posts_created_at` trên `(created_at DESC)`, `idx_news_posts_category` trên `(category)`, `idx_news_posts_event_id` trên `(event_id)`, `idx_news_posts_author_id` trên `(author_id)`, `idx_news_posts_is_pinned` trên `(is_pinned)`.

---

## 5. ĐẶC TẢ CHUẨN REST API CONTRACT

### 5.1. Phân Hệ Xác Thực & Quản Lý Phiên (Authentication API)

```
POST /api/auth/register
Mô tả: Đăng ký tài khoản tự phục vụ dành riêng cho Khách Mua Vé (Attendee).
Quyền truy cập: Public.
Quy tắc an ninh: Bắt buộc gán role = 'ATTENDEE'. Vô hiệu hóa mọi tham số role gửi kèm.
Request Body:
{
  "name": "Nguyen Van A",
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
Success Response (HTTP 201 Created):
{
  "success": true,
  "message": "Đăng ký tài khoản thành công",
  "user": { "id": 12, "name": "Nguyen Van A", "email": "user@example.com", "role": "ATTENDEE" },
  "accessToken": "eyJhbGciOi..."
}
Set-Cookie Header:
refreshToken=eyJhbGciOi...; HttpOnly; Secure; SameSite=Lax; Path=/api/auth; Max-Age=604800
```

```
POST /api/auth/login
Mô tả: Đăng nhập hệ thống, kiểm tra mật khẩu Bcrypt và cấp cặp Token xác thực.
Quyền truy cập: Public.
Request Body: { "email": "user@example.com", "password": "SecurePassword123!" }
Success Response (HTTP 200 OK):
{
  "success": true,
  "user": { "id": 12, "name": "Nguyen Van A", "email": "user@example.com", "role": "ATTENDEE" },
  "accessToken": "eyJhbGciOi..."
}
Error Response (HTTP 401 Unauthorized):
{ "error": "Email hoặc mật khẩu không chính xác hoặc tài khoản đã bị tạm ngưng/khóa" }
```

```
POST /api/auth/refresh
Mô tả: Cấp mới Access Token bằng Refresh Token từ HttpOnly Cookie.
Headers: Cookie: refreshToken=...
Success Response (HTTP 200 OK): { "success": true, "accessToken": "eyJhbGciOiNewToken..." }
```

```
PUT /api/auth/profile
Mô tả: Cập nhật thông tin cá nhân (Họ tên, Số điện thoại).
Headers: Authorization: Bearer <token>
Request Body: { "name": "Nguyen Van A Updated", "phone": "0912345678" }
Success Response (HTTP 200 OK): { "success": true, "message": "Cập nhật thông tin hồ sơ thành công", "user": { ... } }
```

```
PUT /api/auth/password
Mô tả: Thay đổi mật khẩu đăng nhập an toàn.
Headers: Authorization: Bearer <token>
Request Body: { "currentPassword": "OldPassword123!", "newPassword": "NewPassword456!" }
Success Response (HTTP 200 OK): { "success": true, "message": "Đổi mật khẩu thành công" }
```

```
POST /api/auth/logout
Mô tả: Đăng xuất và xóa Refresh Token khỏi Cookie trình duyệt.
Success Response (HTTP 200 OK): { "success": true, "message": "Đăng xuất thành công" }
```

---

### 5.2. Phân Hệ Khám Phá & Sự Kiện Công Khai (Public Events API)

```
GET /api/events
Mô tả: Lấy danh sách sự kiện mở bán công khai (status = 'LIVE').
Query Params: ?province=HN&tag=TECH&page=1&limit=12
Success Response (HTTP 200 OK):
{
  "events": [
    {
      "id": 101,
      "title": "Vietnam Tech Summit 2026",
      "province_code": "HN",
      "location_name": "Trung tâm Hội nghị Quốc gia",
      "start_date": "2026-12-01T08:00:00Z",
      "tiers": [
        { "id": 1, "name": "Standard", "price": 200000, "remaining_quantity": 85 },
        { "id": 2, "name": "VIP", "price": 500000, "remaining_quantity": 12 }
      ]
    }
  ],
  "total": 45
}
```

```
GET /api/events/recommendations
Mô tả: Lấy danh sách sự kiện gợi ý kết hợp (Hybrid Recommendation: 35% category, 25% tags, 25% history, 15% distance).
Headers: Authorization: Bearer <token> (Tùy chọn)
Success Response (HTTP 200 OK):
{
  "recommendations": [
    { "id": 105, "title": "AI in Action", "score": 0.88, "match_reason": "Dựa trên thẻ TECH bạn quan tâm" }
  ]
}
```

```
GET /api/location/distance
Mô tả: Tra cứu nhanh cự ly khoảng cách giữa tỉnh/thành của khách và sự kiện.
Query Params: ?from=HN&to=HCM
Success Response (HTTP 200 OK):
{ "from": "HN", "to": "HCM", "distance_km": 1138, "display_text": "Cách bạn ~1138 km" }
```

```
GET /api/stars
Mô tả: Danh sách nghệ sĩ, ban nhạc và ban tổ chức xác thực (Stars Directory).
Query Params: ?search=7uppercuts&genre=Punk&role=ARTIST&limit=20&page=1
Success Response (HTTP 200 OK):
{
  "stars": [
    {
      "id": 1,
      "slug": "7uppercuts",
      "name": "7UPPERCUTS",
      "role": "Nghệ sĩ",
      "role_type": "ARTIST",
      "verified": true,
      "avatar": "/images/events/jazz.svg",
      "genre": "Punk Rock & Alternative",
      "followers_count": 148500,
      "events": [ ... ]
    }
  ],
  "total": 8,
  "page": 1,
  "limit": 20
}
```

```
GET /api/stars/:id
Mô tả: Chi tiết hồ sơ nghệ sĩ/ban tổ chức kèm trục thời gian lịch hoạt động (Activity Timeline).
Success Response (HTTP 200 OK):
{
  "star": {
    "id": 1,
    "slug": "7uppercuts",
    "name": "7UPPERCUTS",
    "role": "Nghệ sĩ",
    "verified": true,
    "avatar": "/images/events/jazz.svg",
    "genre": "Punk Rock & Alternative",
    "bio": "7UPPERCUTS là ban nhạc punk rock nổi tiếng Sài Gòn...",
    "followers_count": 148500,
    "events": [
      {
        "id": 6,
        "title": "BỐC FEST",
        "date": "2026-09-19T18:00:00Z",
        "display_date": "19 Tháng 09, 2026",
        "status": "LIVE",
        "starting_price": 599000,
        "location": "Sân khấu Lan Anh, TP. Hồ Chí Minh"
      }
    ]
  }
}
```

```
POST /api/stars/:id/follow
Mô tả: Bật/tắt theo dõi nghệ sĩ hoặc ban tổ chức trong thời gian thực.
Success Response (HTTP 200 OK):
{
  "success": true,
  "following": true,
  "followers_count": 148501,
  "star_id": 1,
  "star_name": "7UPPERCUTS"
}
```

---

### 5.3. Phân Hệ Đặt Vé, Giữ Chỗ & Thanh Toán (Reservation & Orders API)

```
POST /api/orders/reserve
Mô tả: Khóa vé giữ chỗ 15 phút nguyên tử trong 1 Database Transaction duy nhất.
Headers:
  Authorization: Bearer <token> (Bắt buộc hoặc Tùy chọn cho khách vãng lai có session)
Rate Limit: Tối đa 25 requests / phút / IP.
Request Body:
{
  "event_id": 101,
  "items": [
    { "ticket_tier_id": 1, "quantity": 2 },
    { "ticket_tier_id": 2, "quantity": 1 }
  ],
  "promo_code": "SUMMER2026"
}
Success Response (HTTP 201 Created):
{
  "success": true,
  "orderId": 558,
  "orderShortId": "ord_9f81a7",
  "status": "RESERVED",
  "total": 800000,
  "discount": 100000,
  "expires_at": "2026-11-15T10:25:00.000Z",
  "reservation_expires_at": "2026-11-15T10:25:00.000Z",
  "order": {
    "id": 558,
    "public_id": "ord_9f81a7b2c0e3",
    "status": "RESERVED",
    "total_gross": 800000,
    "discount_amount": 100000,
    "expires_at": "2026-11-15T10:25:00.000Z"
  }
}
Error Response (HTTP 409 Conflict):
{ "error": "Số lượng vé khả dụng của hạng vé không đủ đáp ứng", "code": "INVENTORY_EXHAUSTED" }
```

```
POST /api/orders/:id/checkout
Mô tả: Khởi tạo thanh toán trực tuyến hoặc hoàn tất tức thì cho đơn 0 đồng.
Headers: Authorization: Bearer <token>
Request Body:
{
  "payment_method": "GATEWAY_ONLINE",
  "buyer": { "name": "Nguyen Van A", "email": "a@example.com" },
  "attendees": [
    { "ticket_tier_id": 1, "name": "Nguyen Van A", "email": "a@example.com" }
  ]
}
Success Response - Đơn 0 đồng (HTTP 200 OK):
{
  "success": true,
  "status": "COMPLETED",
  "message": "Đơn hàng miễn phí đã được duyệt hoàn tất tức thì",
  "order": { "id": 558, "status": "COMPLETED", "payment_status": "NO_PAYMENT_REQUIRED" }
}
Success Response - Đơn có phí > 0đ (HTTP 200 OK):
{
  "success": true,
  "status": "PENDING_PAYMENT",
  "payment_url": "/mock-payment-gateway?orderId=558",
  "order": { "id": 558, "status": "PENDING_PAYMENT", "payment_status": "UNPAID" }
}
```

```
POST /api/orders/webhook/payment-callback
Mô tả: Nhận tín hiệu xác nhận thanh toán trực tuyến có chữ ký HMAC-SHA256 từ cổng thanh toán.
Headers: X-Signature: <hmac_sha256>
Request Body:
{
  "order_public_id": "ord_9f81a7b2c0e3",
  "payment_ref": "TXN_VN_20261115_8819",
  "amount_paid": 800000,
  "status": "SUCCESS"
}
Success Response (HTTP 200 OK): { "acknowledged": true }
```

```
GET /api/orders/:publicId/receipt
Mô tả: Tra cứu biên lai điện tử công khai an toàn qua public_id.
Quyền truy cập: Public (thông qua public_id).
Quy tắc an ninh: KHÔNG trả về mã QR vé hoặc barcode vé thô để tránh rò rỉ quyền sử dụng vé.
Success Response (HTTP 200 OK):
{
  "order": {
    "public_id": "ord_9f81a7b2c0e3",
    "event_title": "Vietnam Tech Summit 2026",
    "status": "COMPLETED",
    "total_amount": 800000,
    "payment_gateway": "GATEWAY_ONLINE",
    "paid_at": "2026-11-15T10:15:22.000Z",
    "attendees": [
      { "name": "Nguyen Van A", "tier_name": "Standard" }
    ]
  }
}
```

---

### 5.4. Phân Hệ Ban Tổ Chức (Organizer Studio API)

```
POST /api/events
Mô tả: Tạo sự kiện mới.
Headers: Authorization: Bearer <token> (Role: ORGANIZER)
Request Body:
{
  "title": "DevOps Day Hanoi 2026",
  "province_code": "HN",
  "location_name": "Keangnam Landmark 72",
  "start_date": "2026-12-10T09:00:00Z",
  "end_date": "2026-12-10T17:00:00Z",
  "tags": ["TECH", "DEVOPS"],
  "refund_policy": {
    "allow_refund": true,
    "max_days_after_purchase": 3,
    "min_days_before_event": 5,
    "refund_percentage": 100
  }
}
```

```
POST /api/events/:id/tiers
Mô tả: Thêm hạng vé mới cho sự kiện.
Headers: Authorization: Bearer <token> (Role: ORGANIZER)
Request Body: { "name": "Early Bird", "price": 150000, "total_quantity": 100, "min_per_order": 1, "max_per_order": 5 }
```

```
DELETE /api/events/:id/tiers/:tierId
Mô tả: Xóa hạng vé.
Quy tắc bảo toàn kế toán: Bị từ chối với HTTP 409 Conflict nếu hạng vé đã phát sinh đơn hàng hoặc vé thực tế.
```

```
GET /api/events/:id/attendees/export
Mô tả: Xuất toàn bộ danh sách người tham dự sự kiện ra file CSV (UTF-8 BOM).
Headers: Authorization: Bearer <token> (Role: ORGANIZER)
```

```
GET /api/events/:id/export/sales
Mô tả: Xuất báo cáo doanh thu bán vé chi tiết của sự kiện ra file CSV (UTF-8 BOM).
Headers: Authorization: Bearer <token> (Role: ORGANIZER)
```

```
POST /api/events/upload-image
Mô tả: Tải ảnh sự kiện lên kho lưu trữ đám mây Supabase Storage, tự động xác thực chữ ký magic bytes, khử EXIF và nén chuyển đổi sang định dạng WebP.
Headers: Authorization: Bearer <token> (Role: ORGANIZER, ADMIN)
Content-Type: multipart/form-data hoặc application/json
Request Body (Multipart):
  file: <Binary File (PNG, JPEG, WebP)>
  mediaType: "cover" | "banner" | "blog" (Mặc định: "cover")
  eventId: <ID sự kiện> (Tùy chọn)
Request Body (JSON):
{
  "fileData": "data:image/png;base64,...",
  "fileName": "cover-image.png",
  "mimeType": "image/png",
  "mediaType": "cover",
  "eventId": 15
}
Success Response (HTTP 200 OK):
{
  "success": true,
  "message": "Tải ảnh lên và tự động tối ưu hóa thành công",
  "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/events/15/covers/b3a1...webp",
  "path": "events/15/covers/b3a1...webp",
  "key": "events/15/covers/b3a1...webp",
  "size": 145200,
  "mimeType": "image/webp",
  "metadata": {
    "width": 1600,
    "height": 1200,
    "size": 145200,
    "originalSize": 2450000,
    "savingsPercent": 94,
    "format": "webp"
  }
}
Quy tắc kiểm soát:
- Kích thước tệp tối đa: 10MB.
- Định dạng chấp nhận: PNG, JPEG, WebP (Kiểm tra bằng Magic Bytes signature).
- Từ chối tuyệt đối tệp Video (HTTP 400), tệp PDF (HTTP 400) và tệp SVG độc hại.
- Phòng chống IDOR: Ban tổ chức chỉ được tải ảnh cho sự kiện thuộc tài khoản của mình.
```

```
DELETE /api/events/:id/images/:type
Mô tả: Xóa an toàn hình ảnh sự kiện khỏi Supabase Storage và làm rỗng tham chiếu trong cơ sở dữ liệu PostgreSQL.
Headers: Authorization: Bearer <token> (Role: ORGANIZER, ADMIN)
URL Params: :id (ID sự kiện), :type ("cover" | "banner")
Request Body (Tùy chọn): { "storagePath": "events/15/covers/b3a1...webp" }
Success Response (HTTP 200 OK):
{
  "success": true,
  "message": "Xóa hình ảnh thành công"
}
Quy tắc an ninh:
- Xác thực quyền sở hữu sự kiện (IDOR prevention).
- Chống tấn công Directory Traversal (nghiêm cấm ký tự `..`).
```

```
GET /api/events/:id/attachments
Mô tả: Lấy danh sách tài liệu PDF đính kèm của sự kiện.
Success Response (HTTP 200 OK):
{
  "attachments": [
    { "id": "att-1", "filename": "Lich-trinh-su-kien.pdf", "size": 102400, "url": "..." }
  ]
}
```

```
POST /api/events/:id/attachments
Mô tả: Tải lên tài liệu PDF đính kèm cho sự kiện (lưu trữ an toàn trên Supabase Storage).
Headers: Authorization: Bearer <token> (Role: ORGANIZER, ADMIN)
Content-Type: multipart/form-data
Success Response (HTTP 201 Created):
{
  "message": "Tải lên tài liệu PDF sự kiện thành công",
  "attachment": { "id": "att-1732...", "filename": "Bao-cao.pdf", "size": 150000, "url": "..." }
}
```

```
PUT /api/events/:id/attachments/:attachmentId
Mô tả: Chỉnh sửa tên hiển thị hoặc mô tả tài liệu PDF đính kèm.
Headers: Authorization: Bearer <token> (Role: ORGANIZER, ADMIN)
Request Body: { "filename": "Lich-trinh-moi.pdf", "description": "Bản cập nhật v2" }
Success Response (HTTP 200 OK):
{
  "message": "Cập nhật tài liệu đính kèm thành công",
  "attachment": { "id": "att-1", "filename": "Lich-trinh-moi.pdf", ... }
}
```

```
DELETE /api/events/:id/attachments/:attachmentId
Mô tả: Xóa tài liệu PDF đính kèm khỏi sự kiện.
Headers: Authorization: Bearer <token> (Role: ORGANIZER, ADMIN)
Success Response (HTTP 200 OK):
{
  "message": "Đã xóa tài liệu đính kèm thành công"
}
```

---

### 5.5. Phân Hệ Quản Trị Sàn & Báo Cáo Kiểm Toán (Platform Admin API)

```
GET /api/admin/stats
Mô tả: Lấy báo cáo thống kê điều hành toàn sàn từ dữ liệu thật PostgreSQL.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Success Response (HTTP 200 OK):
{
  "total_gmv": 1500000000,
  "total_commission_net": 75000000,
  "total_escrow_holding": 1425000000,
  "total_orders": 3420,
  "total_users": 12500,
  "refund_rate_percentage": 1.25
}
```

```
POST /api/admin/events/:id/mass-refund
Mô tả: Admin kích hoạt lệnh hoàn tiền hàng loạt 100% khi sự kiện bị hủy bỏ.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Success Response (HTTP 200 OK):
{
  "success": true,
  "message": "Đã kích hoạt hoàn tiền hàng loạt thành công cho 240 đơn hàng",
  "affected_orders_count": 240,
  "total_refunded_amount": 120000000
}
```

```
POST /api/admin/users/:id/toggle-status
Mô tả: Tạm ngưng / Kích hoạt lại tài khoản người dùng (Thu hồi phiên tức thời).
Headers: Authorization: Bearer <token> (Role: ADMIN)
Success Response (HTTP 200 OK):
{ "success": true, "message": "Cập nhật trạng thái tài khoản thành công", "is_suspended": true }
```

```
GET /api/admin/export/audit
Mô tả: Xuất báo cáo kiểm toán tài chính toàn sàn ra file CSV UTF-8 BOM.
Headers: Authorization: Bearer <token> (Role: ADMIN)
```

```
GET /api/admin/announcements
Mô tả: Lấy danh sách toàn bộ thông báo phát sóng toàn sàn.
Headers: Authorization: Bearer <token> (Role: ADMIN)
```

```
POST /api/admin/announcements
Mô tả: Tạo và phát sóng thông báo mới toàn sàn.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Request Body:
{
  "title": "Thông báo bảo trì hệ thống",
  "message": "Hệ thống sẽ bảo trì định kỳ lúc 02:00 sáng...",
  "type": "MAINTENANCE",
  "target_role": "ALL"
}
Success Response (HTTP 201 Created):
{
  "success": true,
  "announcement": { "id": 15, "title": "...", "type": "MAINTENANCE", "target_role": "ALL" },
  "recipients_count": 56
}
```

```
PUT /api/admin/announcements/:id
Mô tả: Chỉnh sửa nội dung, tiêu đề, phân loại hoặc đối tượng tiếp nhận thông báo đã phát.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Request Body:
{
  "title": "Thông báo bảo trì hệ thống (Cập nhật thời gian)",
  "message": "Thời gian bảo trì dời sang 03:00...",
  "type": "MAINTENANCE",
  "target_role": "ALL"
}
Success Response (HTTP 200 OK):
{
  "success": true,
  "announcement": { "id": 15, ... }
}
```

```
DELETE /api/admin/announcements/:id
Mô tả: Xóa thông báo toàn sàn khỏi hệ thống.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Success Response (HTTP 200 OK):
{
  "success": true,
  "message": "Đã xóa thông báo chung thành công"
}
```

### 5.6. Phân Hệ Quản Lý Báo Cáo Vi Phạm (Reports API)

```
POST /api/reports
Mô tả: Khán giả hoặc Ban tổ chức gửi báo cáo vi phạm, nội dung sai sự thật hoặc khiếu nại sự cố.
Headers: Authorization: Bearer <token> (Tùy chọn)
Request Body:
{
  "target_type": "EVENT" | "ATTENDEE" | "SYSTEM",
  "target_id": "1",
  "target_title": "Đêm Nhạc EDM 2026",
  "reason": "FRAUD" | "MISLEADING" | "INAPPROPRIATE" | "COPYRIGHT" | "POLICY_VIOLATION" | "TECHNICAL" | "OTHER",
  "description": "Chi tiết phản ánh vi phạm...",
  "reporter_name": "Nguyễn Văn A",
  "reporter_email": "a@example.com"
}
Success Response (HTTP 201 Created):
{
  "success": true,
  "message": "Báo cáo của bạn đã được gửi thành công. Ban quản trị sẽ xác minh và xử lý sớm nhất.",
  "report": { "id": 1, "status": "PENDING", ... }
}
```

```
GET /api/reports/my
Mô tả: Xem danh sách các báo cáo do tài khoản hiện tại gửi lên hệ thống.
Headers: Authorization: Bearer <token>
Success Response (HTTP 200 OK):
{ "success": true, "reports": [ ... ] }
```

```
GET /api/admin/reports
Mô tả: Quản trị viên tra cứu toàn bộ danh sách báo cáo vi phạm kèm bộ lọc đa chiều.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Query Params: status, role, target_type, search, limit, offset
Success Response (HTTP 200 OK):
{ "success": true, "reports": [ ... ] }
```

```
GET /api/admin/reports/stats
Mô tả: Thống kê tổng hợp số lượng báo cáo theo từng trạng thái.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Success Response (HTTP 200 OK):
{ "success": true, "stats": { "total": 12, "pending": 3, "investigating": 2, "resolved": 6, "dismissed": 1 } }
```

```
PUT /api/admin/reports/:id
Mô tả: Quản trị viên cập nhật trạng thái xử lý và ghi chú thẩm định báo cáo vi phạm.
Headers: Authorization: Bearer <token> (Role: ADMIN)
Request Body:
{
  "status": "INVESTIGATING" | "RESOLVED" | "DISMISSED" | "PENDING",
  "admin_notes": "Đã xác minh và áp dụng chế tài cảnh báo Ban tổ chức."
}
Success Response (HTTP 200 OK):
{ "success": true, "message": "Cập nhật trạng thái xử lý báo cáo thành công", "report": { ... } }
```

```
POST /api/events/:id/report
Mô tả: Endpoint thuận tiện để người dùng báo cáo nhanh một sự kiện cụ thể.
Request Body:
{ "reason": "MISLEADING", "description": "Thông tin sự kiện không chính xác" }
Success Response (HTTP 201 Created):
{ "success": true, "message": "Báo cáo của bạn đã được gửi thành công", "report": { ... } }
```

### 5.7. Phân Hệ Tin Tức & Bảng Tin Ban Tổ Chức (News & Organizer Announcements API)

```
GET /api/news
Mô tả: Lấy danh sách bài viết tin tức, thông báo công khai dành cho khán giả và khách tham quan.
Quyền truy cập: Public.
Query Params: category, search, event_id, author_id, my, limit, page
Success Response (HTTP 200 OK):
{
  "posts": [
    {
      "id": 1,
      "title": "Thông báo chính thức: Cập nhật sơ đồ khán phòng & quy định Check-in...",
      "summary": "Ban tổ chức xin trân trọng thông báo tới toàn thể khán giả...",
      "content": "Toàn văn nội dung bài viết...",
      "category": "ANNOUNCEMENT",
      "cover_image": "/images/events/music-concert.svg",
      "event_id": 1,
      "event_title": "EDM Supernatural Concert 2026",
      "author_id": 2,
      "author_name": "Ban Tổ Chức EDM Vietnam",
      "author_role": "ORGANIZER",
      "views_count": 342,
      "is_pinned": true,
      "created_at": "2026-11-21T16:30:00.000Z",
      "updated_at": "2026-11-21T16:30:00.000Z"
    }
  ]
}
```

```
GET /api/news/my
Mô tả: Ban tổ chức hoặc Quản trị viên xem danh sách các bài viết do chính tài khoản mình đăng tải.
Quyền truy cập: Yêu cầu đăng nhập (Role: ORGANIZER, ADMIN).
Headers: Authorization: Bearer <token>
Query Params: category, search, event_id, limit, page
Success Response (HTTP 200 OK):
{
  "posts": [ ... ]
}
```

```
GET /api/news/:id
Mô tả: Xem chi tiết bài viết tin tức và tự động tăng số lượt xem (views_count + 1).
Quyền truy cập: Public.
Success Response (HTTP 200 OK):
{
  "post": {
    "id": 1,
    "title": "Thông báo chính thức: Cập nhật sơ đồ khán phòng...",
    "summary": "...",
    "content": "...",
    "category": "ANNOUNCEMENT",
    "cover_image": "/images/events/music-concert.svg",
    "event_id": 1,
    "event_title": "EDM Supernatural Concert 2026",
    "author_id": 2,
    "author_name": "Ban Tổ Chức EDM Vietnam",
    "views_count": 343,
    "is_pinned": true,
    "created_at": "2026-11-21T16:30:00.000Z",
    "updated_at": "2026-11-21T16:30:00.000Z"
  }
}
Error Response:
- HTTP 404 Not Found: { "error": "Bài viết không tồn tại" }
```

```
POST /api/news
Mô tả: Ban tổ chức hoặc Admin tạo bài viết mới gắn với sự kiện hoặc thông báo chung của đơn vị tổ chức.
Quyền truy cập: Yêu cầu đăng nhập (Role: ORGANIZER, ADMIN).
Headers: Authorization: Bearer <token>
Request Body:
{
  "title": "Lịch trình chi tiết các phiên tham luận",
  "summary": "Khám phá danh sách diễn giả hàng đầu...",
  "content": "Nội dung bài viết đầy đủ...",
  "category": "SCHEDULE" | "ANNOUNCEMENT" | "PROMO" | "GUIDE" | "GENERAL",
  "cover_image": "/images/events/tech-summit.svg",
  "event_id": 2,
  "is_pinned": false
}
Success Response (HTTP 201 Created):
{
  "success": true,
  "post": { "id": 10, "title": "Lịch trình chi tiết...", ... }
}
Error Response:
- HTTP 400 Bad Request: { "error": "Tiêu đề và nội dung bài viết không được để trống" }
- HTTP 401 Unauthorized: { "error": "AUTH_TOKEN_MISSING" }
- HTTP 403 Forbidden: { "error": "RBAC_ACCESS_DENIED" }
```

```
PUT /api/news/:id
Mô tả: Ban tổ chức hoặc Admin chỉnh sửa nội dung bài viết (kiểm tra quyền sở hữu).
Quyền truy cập: Yêu cầu đăng nhập (Role: ORGANIZER, ADMIN).
Headers: Authorization: Bearer <token>
Request Body:
{
  "title": "Tiêu đề bài viết sau chỉnh sửa",
  "summary": "Tóm tắt mới...",
  "content": "Nội dung cập nhật...",
  "category": "ANNOUNCEMENT",
  "cover_image": "https://...",
  "is_pinned": true
}
Success Response (HTTP 200 OK):
{
  "success": true,
  "post": { "id": 10, ... }
}
Error Response:
- HTTP 403 Forbidden: { "error": "Bạn không có quyền chỉnh sửa bài viết này" }
- HTTP 404 Not Found: { "error": "Bài viết không tồn tại" }
```

```
DELETE /api/news/:id
Mô tả: Ban tổ chức hoặc Admin xóa bài viết khỏi hệ thống (kiểm tra quyền sở hữu).
Quyền truy cập: Yêu cầu đăng nhập (Role: ORGANIZER, ADMIN).
Headers: Authorization: Bearer <token>
Success Response (HTTP 200 OK):
{
  "success": true,
  "message": "Xóa bài viết thành công"
}
Error Response:
- HTTP 403 Forbidden: { "error": "Bạn không có quyền xóa bài viết này" }
- HTTP 404 Not Found: { "error": "Bài viết không tồn tại" }
```

---

## 6. ĐẶC TẢ CƠ CHẾ KỸ THUẬT CHUYÊN SÂU & PHÒNG VỆ AN NINH

### 6.1. Cơ Chế Khóa Kho Vé Nguyên Tử Đơn Nhất 15 Phút (Atomic Reservation Engine)
Toàn bộ quy trình giữ chỗ vé được thực thi trong **1 PostgreSQL Database Transaction duy nhất** để triệt tiêu hoàn toàn rủi ro bán vượt kho vé (Zero Overbooking) và race conditions:
```sql
BEGIN;
  -- 1. Khóa và kiểm tra các dòng hạng vé theo thứ tự ID tăng dần (ngăn chặn Deadlock 40P01)
  SELECT id, remaining_quantity, min_per_order, max_per_order 
  FROM ticket_tiers 
  WHERE id IN ($1, $2) 
  ORDER BY id ASC 
  FOR UPDATE;

  -- 2. Kiểm tra số lượng khả dụng: IF remaining_quantity < requested THEN ROLLBACK; RETURN 409;

  -- 3. Cập nhật trừ kho vé:
  UPDATE ticket_tiers 
  SET remaining_quantity = remaining_quantity - $requested, updated_at = NOW() 
  WHERE id = $id;

  -- 4. Khóa và áp dụng mã giảm giá (nếu có):
  SELECT id, used_count, max_uses FROM promo_codes WHERE code = $code FOR UPDATE;
  UPDATE promo_codes SET used_count = used_count + 1 WHERE id = $promo_id;

  -- 5. Tạo đơn hàng RESERVED với reserved_until = NOW() + INTERVAL '15 minutes';
  INSERT INTO orders (...) VALUES (...);

  -- 6. Tạo các dòng order_items chi tiết;
COMMIT;
```

### 6.2. Cơ Chế Giữ Chỗ Trực Tiếp Tốc Độ Cao & Kiểm Soát Tần Suất (Direct Atomic Reservation & Rate Limiting)
* **Triệt tiêu hàng đợi ảo phức tạp:** Nhằm tối ưu hóa hiệu năng, giảm thiểu độ trễ và loại bỏ sự phụ thuộc vào hàng đợi ảo (Virtual Waiting Room), hệ thống xử lý giao dịch giữ chỗ vé trực tiếp với kiến trúc khóa kho nguyên tử đơn nhất.
* **Cơ chế phòng vệ chống bot & đầu cơ vé:**
  - Áp dụng Rate Limiting phân tầng: tối đa 25 requests / phút / địa chỉ IP cho endpoint giữ chỗ `POST /api/orders/reserve`.
  - Kiểm tra Idempotency Key chống gửi trùng lặp đơn hàng từ bot.
  - Khóa cấp hàng `SELECT ... FOR UPDATE` tuần tự theo `ticket_tier_id` triệt tiêu 100% tình trạng bán vượt kho (Overselling) và rủi ro deadlock.

### 6.3. Tiến Trình Dọn Dẹp Nền & Thông Báo Vé Nhả Lại (Background Reclaim Worker)
Tiến trình nền chạy định kỳ mỗi **15 giây**:
```sql
SELECT id, event_id, promo_code FROM orders 
WHERE status = 'RESERVED' AND reserved_until < NOW();
```
Với mỗi đơn hết hạn:
1. Mở Transaction: chuyển `status = 'EXPIRED'`, `payment_status = 'EXPIRED'`.
2. Cộng hoàn trả `remaining_quantity` cho từng `ticket_tiers` liên quan.
3. Giảm trừ `used_count` của mã ưu đãi `promo_codes` đã áp dụng.
4. `COMMIT` Transaction.
5. Tự động phục hồi tồn kho vé mở bán trực tiếp trên sàn cho cộng đồng khán giả.

### 6.4. Sinh Mã QR Bằng Vector SVG Thuần (ISO/IEC 18004)
* **Định dạng:** Mã QR được sinh trực tiếp dưới dạng chuẩn Vector SVG thuần túy thông qua thư viện chuẩn hóa (Error Correction Level M, ISO/IEC 18004).
* **Đặc tính:** Không phụ thuộc thẻ `<img>` chứa dữ liệu raster PNG base64, co giãn sắc nét trên mọi mật độ điểm ảnh (Retina / High-DPI), hiển thị rõ ràng và tiện lợi khi lưu trữ hay tra cứu.

### 6.5. Bộ Chuyển Đổi Thanh Toán Mô Phỏng (Online Sandbox Adapter)
* Phục vụ kiểm thử E2E tự động và phát triển cục bộ theo nguyên tắc Online-only 100%:
  - Đơn hàng có giá trị > 0đ chuyển sang `PENDING_PAYMENT`, trả về URL thanh toán mô phỏng `/mock-payment-gateway?orderId=...`.
  - Giao diện mô phỏng cung cấp nút *"Xác nhận Thanh toán"* (gọi API xác thực chữ ký HMAC-SHA256 cập nhật đơn `COMPLETED`) và *"Hủy Giao dịch"*.
  - Tuyệt đối không cho phép phương thức `OFFLINE` hoặc tiền mặt.

### 6.6. Phòng Vệ An Ninh Nhiều Lớp
1. **Xóa Bỏ Backdoor Xác Thực:** 100% token phải vượt qua xác minh chữ ký `jwt.verify(token, JWT_ACCESS_SECRET)`.
2. **Khóa Đăng Ký Công Khai:** API đăng ký cưỡng chế gán `user.role = 'ATTENDEE'`.
3. **Phòng Chống IDOR:** Kiểm tra quyền sở hữu đối với mọi truy vấn/thao tác trên đơn hàng, vé, hồ sơ và sự kiện.
4. **Làm Sạch XSS:** Toàn bộ nội dung mô tả, blog và tin nhắn chạy qua middleware khử trùng DOMPurify.
5. **Thu Hồi Phiên Tức Thời:** Kiểm tra cờ `is_suspended` và `deleted_at`; nếu tài khoản bị khóa, từ chối ngay với HTTP 401.

### 6.7. Kiến Trúc Lưu Trữ Đám Mây Supabase Storage & Tối Ưu Hóa Hình Ảnh WebP
1. **Luồng dữ liệu chuẩn (Target Storage Pipeline):**  
   `React Frontend` → `Authenticated Node.js Backend` → `Supabase Storage (event-images bucket)` → `PostgreSQL Metadata (event_media_assets)` → `Supabase Global CDN` → `React UI Display`.
2. **Nguyên tắc phi phụ thuộc máy chủ cục bộ (Stateless Cloud-Native):**  
   - Tuyệt đối không lưu trữ tệp người dùng tải lên vào thư mục cục bộ (`/uploads`, `/public/uploads`).
   - Tuyệt đối không lưu chuỗi Base64 dung lượng lớn vào PostgreSQL.
   - Quá trình tải lên được đệm trực tiếp trong bộ nhớ tạm (Memory Buffer) qua `multer.memoryStorage()`, không sinh tệp rác trên đĩa cứng máy chủ.
3. **Chiến lược cấu hình Bucket:**  
   - Bucket công khai: `event-images` (`public = true`, `file_size_limit = 10485760` bytes).
   - Danh mục MIME được phép: `image/png`, `image/jpeg`, `image/webp`. Cấm tuyệt đối video, PDF và SVG độc hại.
   - Khóa lưu trữ bất biến (Immutable Keys): `events/{eventId}/{subfolder}/{uuid}.webp` (với `subfolder` thuộc `covers`, `banners`, hoặc `blog`).
4. **Quy trình tối ưu hóa hình ảnh máy chủ (Server-side Sharp Pipeline):**  
   - Khử toàn bộ metadata nhạy cảm (EXIF stripping) bảo vệ quyền riêng tư người dùng.
   - Tự động xoay ảnh chuẩn theo chiều EXIF Orientation (`.rotate()`).
   - Ép giới hạn kích thước không biến dạng (Cover: max 1600px; Banner: max 1920px; Blog: max 1400px; không phóng to ảnh nhỏ).
   - Nén chuyển đổi sang chuẩn `WebP` với chất lượng nén `quality = 82`, tiết kiệm 60-90% băng thông truyền tải.
   - Cơ chế phòng vệ Decompression Bomb: Giới hạn tối đa 50 triệu điểm ảnh (`limitInputPixels: 50000000`).
5. **Giao dịch bù trừ & Vòng đời thay thế, xóa tệp an toàn (Compensating Lifecycle):**  
   - Khi lưu metadata vào PostgreSQL thất bại, hệ thống tự động thực thi thao tác bù trừ xóa đối tượng mồ côi vừa tải lên Supabase Storage.
   - Khi Ban tổ chức thay đổi ảnh sự kiện: Đối tượng mới được tải lên và tham chiếu trong DB trước; sau khi cam kết DB thành công, đối tượng cũ trên Supabase mới được thu hồi dọn dẹp.
   - Khi xóa sự kiện (Hard-delete), toàn bộ đối tượng ảnh liên quan được dọn dẹp triệt để. Khi sự kiện có đơn hàng (Soft-delete), ảnh được giữ lại phục vụ lưu trữ kế toán và hiển thị đơn hàng lịch sử.

### 6.8. Hệ Thống Đồ Họa Vector SVG & Bản Sắc Thương Hiệu Độc Quyền (100% Original Handcrafted SVG Engine)
1. **Nguyên tắc thiết kế & Sở hữu mã nguồn (Zero Third-Party Dependency):**  
   - Loại bỏ 100% các thư viện icon bên ngoài (`lucide-react`, `@phosphor-icons/react`, `@tabler/icons-react`, `@fortawesome/*`, Font Awesome, icon fonts).
   - Tuyệt đối không dùng emoji hoặc ký tự Unicode trang trí làm icon giao diện người dùng. Không dùng ảnh raster PNG/GIF cho các trạng thái hoạt họa hay icon.
   - Toàn bộ đồ họa giao diện, logo, minh họa và chuyển động được lập trình trực tiếp bằng mã nguồn SVG thuần túy trong frontend TicketFlow.
2. **Ngôn ngữ hình học đặc trưng TicketFlow:**  
   - **Mô-típ nhận diện:** Cuống vé sự kiện với đường cắt răng cưa (Ticket Perforation Notches) kết hợp dòng chảy ruy băng năng động (Dynamic Ribbon Flow).
   - **Quy chuẩn thông số Vector:** Hệ thống lưới chuẩn `viewBox="0 0 24 24"`, độ dày nét đồng nhất 2px, đầu nối bo góc tròn (`stroke-linecap="round"`, `stroke-linejoin="round"`), màu sắc kế thừa động `color: currentColor`.
   - **Thang kích thước quang học:** `xs` (14px), `sm` (16px), `md` (20px), `lg` (24px), `xl` (32px), `2xl` (48px).
3. **Minh họa trạng thái rỗng & Chuyển động hoạt họa thuần Vector:**  
   - `EmptyStateIllustration.jsx`: Cung cấp các hình minh họa vector chuyên biệt không tốn dung lượng mạng (`empty-tickets`, `empty-notifications`, `empty-events`, `empty-attendees`, `empty-transactions`, `empty-analytics`, `empty-upload`, `empty-search`).
   - `VectorAnimation.jsx`: 5 chuyển động hoạt họa CSS SVG không ngốn CPU (`VectorSpinner`, `SuccessVectorAnimation`, `PendingPaymentAnimation`, `ReservationCountdownAnimation`, `StatusFeedbackAnimation`), tuân thủ chuẩn tiền đình `@media (prefers-reduced-motion: reduce)`.

---

## 7. MA TRẬN TRUY XUẤT ĐẶC TẢ & TIÊU CHÍ NGHIỆM THU (TRACEABILITY & ACCEPTANCE CRITERIA)

Bảng đối chiếu toàn diện 54 yêu cầu nguyên tử chuẩn mực đảm bảo tính nhất quán 100% giữa tài liệu đặc tả và mã nguồn thực thi:

| Mã Yêu Cầu | Tên Yêu Cầu & Hành Vi Mong Đợi | Vị Trí Triển Khai Chịu Trách Nhiệm | Tiêu Chí Nghiệm Thu (Acceptance Criteria - Given/When/Then) |
| :--- | :--- | :--- | :--- |
| **REQ-ATT-01** | Tự phục vụ đăng ký & đăng nhập tài khoản an toàn | `auth.service.js`, `RegisterPage.jsx`, `LoginPage.jsx` | **Given** người dùng đăng ký công khai; **When** gửi form; **Then** tài khoản được tạo có `role = 'ATTENDEE'`, nhận Access Token và Refresh Token HttpOnly. |
| **REQ-ATT-02** | Khám phá sự kiện & gợi ý kết hợp đa tầng | `recommendation.service.js`, `HomePage.jsx` | **Given** người dùng có lịch sử quan tâm sự kiện TECH; **When** gọi gợi ý; **Then** hệ thống tính điểm theo tỷ trọng 35/25/25/15 và trả về danh sách sự kiện phù hợp nhất. |
| **REQ-ATT-03** | Định vị cự ly tỉnh/thành tức thì qua bảng tra cứu nhanh | `location.service.js`, `display.js` | **Given** khách ở HN và sự kiện ở HCM; **When** hiển thị thẻ sự kiện; **Then** hiển thị chính xác cự ly ước tính ~1138 km. |
| **REQ-ATT-04** | Trang sự kiện dạng blog đa khối & xem/tải tài liệu PDF | `EventDetailsPage.jsx`, `storage.service.js` | **Given** sự kiện có đính kèm PDF brochure; **When** khách bấm xem/tải; **Then** file PDF tải về thành công, nội dung blog được lọc sạch mã độc XSS. |
| **REQ-ATT-05** | Mua cùng lúc nhiều hạng vé trong 1 đơn hàng (Direct Reservation) | `BookingContext.jsx`, `orders.service.js` | **Given** khách chọn 2 vé Standard và 1 vé VIP; **When** bấm giữ chỗ; **Then** hệ thống kiểm tra `min/max_per_order` và trừ kho chính xác từng hạng vé trực tiếp, không sử dụng giỏ hàng trung gian. |
| **REQ-ATT-06** | Mã giảm giá tính toán chuẩn xác, trừ lượt dùng nguyên tử | `promos.service.js`, `promos.controller.js` | **Given** mã giảm giá còn 1 lượt; **When** 2 người đặt đồng thời; **Then** chỉ đúng 1 người được áp dụng, người kia nhận thông báo mã đã hết lượt. |
| **REQ-ATT-07** | [Đã Bãi Bỏ] Hàng đợi ảo giờ cao điểm | `orders.service.js`, `rate-limiter.middleware.js` | **Given** kiến trúc giữ chỗ trực tiếp; **Then** hàng đợi ảo được loại bỏ hoàn toàn, áp dụng khóa kho nguyên tử và rate limiter 25 req/phút/IP. |
| **REQ-ATT-08** | Khóa vé 15 phút nguyên tử & Rate limit 25 req/phút/IP | `orders.service.js`, `rate-limiter.middleware.js` | **Given** khách đặt giữ chỗ; **Then** đơn chuyển `RESERVED`, khóa vé trong 1 transaction và bắt đầu đếm ngược 15 phút. Vượt quá 25 req/phút bị chặn 429. |
| **REQ-ATT-09** | Thanh toán trực tuyến 100%, xóa sổ OFFLINE, vé 0đ duyệt ngay | `orders.service.js`, `CheckoutPage.jsx` | **Given** đơn > 0đ; **When** checkout; **Then** chuyển `PENDING_PAYMENT` chờ webhook. Đơn 0đ hoàn tất tức thì sang `COMPLETED`. Cấm hoàn toàn OFFLINE. |
| **REQ-ATT-10** | Biên lai điện tử bảo mật, không để lộ mã QR công khai | `orders.service.js`, `ReceiptPage.jsx` | **Given** truy cập `/receipt/:publicId` không đăng nhập; **Then** chỉ xem tóm tắt thanh toán, không hiển thị mã QR vé hoặc barcode vé. |
| **REQ-ATT-11** | Nhận vé điện tử kèm mã QR vector SVG chuẩn hóa | `qr.jsx`, `MyTicketsPage.jsx` | **Given** đơn hàng `COMPLETED`; **Then** sinh mã vé `TKT-...` và mã QR chuẩn vector SVG (ISO/IEC 18004), hiển thị hạng vé và Open Seating. |
| **REQ-ATT-12** | [Đã Loại Bỏ] Tính năng Lưu / Yêu thích sự kiện của khách hàng | `recommendation.service.js`, `HomePage.jsx` | **Given** yêu cầu tối ưu hóa; **Then** tính năng lưu sự kiện, bảng `event_favorites` và các nút thả tim đã được gỡ bỏ toàn diện khỏi hệ thống. |
| **REQ-ATT-14** | Thanh điều hướng khách mua vé tinh gọn (Khám Phá, Stars, Vé Của Tôi, Tin Tức) | `AttendeeLayout.jsx` | **Given** khách truy cập sàn; **Then** thanh điều hướng hiển thị các mục cốt lõi gồm "Khám Phá", "Stars", "Vé Của Tôi", "Tin Tức", loại bỏ các tab trùng lặp. |
| **REQ-ATT-15** | Cổng nghệ sĩ Stars & Trang hồ sơ lịch hoạt động trực quan | `stars.service.js`, `stars.controller.js`, `StarsPage.jsx`, `StarDetailPage.jsx` | **Given** khách tìm kiếm nghệ sĩ (vd: 7UPPERCUTS); **When** xem trang `/stars/:id`; **Then** hiển thị hồ sơ 2 cột đồng nhất: thẻ nghệ sĩ (tích xanh, nút theo dõi thời gian thực) và trục thời gian "Lịch hoạt động" kèm mốc ngày, ảnh bìa, giá và liên kết đặt vé. |
| **REQ-ATT-13** | Hủy vé & nhận hoàn tiền trực tuyến có điều kiện | `orders.service.js` (`refundOrder`), `MyTicketsPage.jsx` | **Given** đơn hàng thỏa mãn chính sách hoàn tiền; **When** bấm yêu cầu hủy vé; **Then** hệ thống hoàn tiền trực tuyến, chuyển vé sang `CANCELLED`. |
| **REQ-ATT-16** | Chuông thông báo preview 3 tin & Trang thông báo đầy đủ | `NotificationBell.jsx`, `NotificationsPage.jsx` | **Given** có nhiều thông báo; **Then** dropdown chỉ preview 3 tin gần nhất; bấm nút chuyển sang `/notifications` để lọc, tìm kiếm và dọn dẹp. |
| **REQ-ATT-17** | Cập nhật hồ sơ cá nhân & Thay đổi mật khẩu an toàn | `auth.controller.js`, `ProfilePage.jsx` | **Given** người dùng đăng nhập; **When** đổi mật khẩu hoặc cập nhật họ tên/phone; **Then** thông tin được lưu an toàn với mã hóa Bcrypt. |
| **REQ-ATT-18** | Chuyển đổi ngôn ngữ song ngữ & Chế độ Sáng/Tối | `LanguageContext.jsx`, `ThemeContext.jsx` | **Given** người dùng sử dụng hệ thống; **When** chọn chuyển ngôn ngữ (VI/EN) hoặc Theme; **Then** toàn bộ giao diện chuyển đổi mượt mà, chuẩn độ tương phản. |
| **REQ-ATT-19** | Báo cáo vi phạm & khiếu nại sự kiện từ khán giả | `ReportModal.jsx`, `EventDetailsPage.jsx`, `MyTicketsPage.jsx` | **Given** khán giả phát hiện vi phạm; **When** gửi form báo cáo; **Then** tạo bản ghi trong bảng `reports` với trạng thái `PENDING` và thông báo tới Admin. |
| **REQ-ATT-20** | Cổng bảng tin & Xem bài đăng ban tổ chức công khai | `news.service.js`, `news.controller.js`, `NewsPage.jsx` | **Given** khách truy cập chuyên trang `/news`; **When** xem danh sách hoặc bấm đọc `/news/:id`; **Then** hiển thị đầy đủ nội dung bài viết, lọc theo danh mục, tăng số lượt xem và bảo vệ an toàn XSS. |
| **REQ-ORG-01** | Cấp phát tài khoản Ban tổ chức bởi Admin & Xác thực Dual-Token | `auth.service.js`, `AdminPage.jsx` | **Given** tài khoản Organizer do Admin duyệt; **When** đăng nhập; **Then** nhận Access Token 15m và Refresh Token HttpOnly, cách ly khỏi Admin space. |
| **REQ-ORG-02** | Cách ly dữ liệu đa người thuê (Multi-Tenancy Isolation) | `events.service.js`, `orders.service.js` | **Given** Ban tổ chức A đăng nhập; **Then** tuyệt đối không thể đọc hay sửa đổi sự kiện, đơn hàng, người tham dự và doanh thu của Ban tổ chức B. |
| **REQ-ORG-03** | Trình soạn thảo sự kiện dạng blog đa khối & upload PDF | `CreateEventPage.jsx`, `OrganizerPage.jsx`, `storage.service.js` | **Given** BTC biên tập sự kiện; **Then** hỗ trợ các khối bài viết linh hoạt và tải lên tài liệu PDF đính kèm thành công không bị chặn. |
| **REQ-ORG-04** | Thiết lập vị trí Tỉnh/Thành & Thẻ chủ đề (Tags) | `events.service.js`, `OrganizerPage.jsx` | **Given** BTC tạo sự kiện; **Then** chọn tỉnh thành từ danh mục 15 tỉnh chuẩn hóa và gắn mảng tags phục vụ gợi ý. |
| **REQ-ORG-05** | Khóa bảo toàn kế toán: Cấm xóa hạng vé đã phát sinh đơn | `tickets.service.js`, `OrganizerPage.jsx` | **Given** hạng vé đã có người đặt mua; **When** BTC gửi lệnh xóa; **Then** hệ thống từ chối ngay với HTTP 409 Conflict. |
| **REQ-ORG-06** | Cấu hình chính sách hoàn hủy vé linh hoạt cho từng sự kiện | `events.service.js`, `OrganizerPage.jsx` | **Given** BTC thiết lập chính sách hoàn vé; **Then** lưu đầy đủ vào `refund_policy` JSONB để kiểm tra tự động khi khách yêu cầu hủy. |
| **REQ-ORG-07** | Quản lý mã khuyến mãi đầy đủ CRUD & chuẩn hóa viết hoa | `promos.service.js`, `OrganizerPage.jsx` | **Given** BTC nhập mã giảm giá `sale50`; **Then** tự động chuyển thành `SALE50`, kiểm soát số lượt dùng và ngày hết hạn. |
| **REQ-ORG-08** | Quản lý vòng đời sự kiện (Draft, Live, Paused, Cancelled, Archived) | `events.service.js`, `OrganizerPage.jsx` | **Given** sự kiện đang `LIVE`; **When** chọn tạm ngưng; **Then** chuyển sang `PAUSED`. Khi xóa sự kiện đã bán vé, kích hoạt hoàn tiền và xóa mềm. |
| **REQ-ORG-09** | Quản lý khách mời & danh sách người tham dự đầy đủ CRUD | `orders.service.js`, `OrganizerPage.jsx` | **Given** BTC quản lý khách; **Then** có thể tạo vé mời VIP thủ công, chỉnh sửa thông tin họ tên/email và thu hồi hoặc hủy vé người tham dự. |
| **REQ-ORG-10** | Xuất danh sách người tham dự ra file CSV chuẩn UTF-8 BOM | `events.controller.js`, `OrganizerPage.jsx` | **Given** BTC bấm Xuất danh sách khách; **Then** file CSV tải về có UTF-8 BOM, hiển thị tiếng Việt có dấu hoàn hảo, không có cột ghế chi tiết. |
| **REQ-ORG-11** | Dashboard phân tích sự kiện độc quyền (Line & Bar charts theo ngày) | `EventAnalyticsDashboard.jsx`, `OrganizerPage.jsx` | **Given** BTC xem analytics sự kiện; **Then** hiển thị GMV, số đơn, biểu đồ đường lượt mua, biểu đồ cột hạng vé và bảng thống kê chi tiết theo ngày. |
| **REQ-ORG-14** | Xuất báo cáo doanh thu bán vé sự kiện ra CSV UTF-8 BOM | `events.controller.js` (`exportSales`), `OrganizerPage.jsx` | **Given** BTC chọn xuất báo cáo bán hàng; **Then** nhận file CSV chứa chi tiết mã đơn, ngày mua, hạng vé, đơn giá, doanh thu thực tế. |
| **REQ-ORG-12** | Quản lý bài đăng & bảng tin sự kiện (News & Posts Full CRUD) | `news.service.js`, `OrganizerPostsTab.jsx`, `OrganizerPage.jsx` | **Given** Ban tổ chức quản lý bài viết; **When** tạo mới, sửa, ghim hoặc xóa bài; **Then** thực thi Full CRUD qua `/api/news`, kiểm tra nghiêm ngặt quyền sở hữu đa người thuê (Multi-Tenancy). |
| **REQ-ORG-15** | Gửi báo cáo vi phạm & khiếu nại lên Admin từ Ban tổ chức | `ReportModal.jsx`, `OrganizerPage.jsx` | **Given** BTC gặp sự cố hoặc hành vi gian lận; **When** gửi báo cáo; **Then** gửi phản ánh lên Quản trị viên sàn với vai trò `ORGANIZER` để thẩm định xử lý. |
| **REQ-ADM-01** | Bảng điều khiển quản trị toàn diện & 4 biểu đồ phân tích thực tế | `AdminAnalyticsDashboard.jsx`, `auth.service.js` | **Given** Admin đăng nhập; **Then** hiển thị KPI sàn, biểu đồ cột sự kiện, biểu đồ đường người dùng, biểu đồ cơ cấu hạng vé thật và biểu đồ lượt mua sự kiện. |
| **REQ-ADM-02** | Khởi tạo & Phê duyệt tài khoản Ban tổ chức | `auth.service.js`, `AdminPage.jsx` | **Given** Admin thẩm định đơn vị tổ chức; **Then** có thể tạo mới tài khoản hoặc nâng cấp người dùng sang vai trò `ORGANIZER`. |
| **REQ-ADM-03** | Điều phối hoàn tiền hàng loạt 100% khi sự kiện bị hủy | `admin.controller.js`, `orders.service.js`, `AdminPage.jsx` | **Given** sự kiện bị hủy; **When** Admin bấm Hoàn tiền hàng loạt; **Then** 100% đơn hàng chuyển `REFUNDED`, thu hồi vé và ghi nhận sổ cái ký quỹ. |
| **REQ-ADM-05** | Xuất báo cáo kiểm toán tài chính toàn sàn ra file CSV UTF-8 BOM | `admin.controller.js`, `AdminPage.jsx` | **Given** Admin chọn xuất kiểm toán; **Then** nhận file CSV chi tiết mã đơn, doanh thu gộp, phí hoa hồng sàn, mã giao dịch cổng thanh toán. |
| **REQ-ADM-06** | Khóa & Tạm ngưng tài khoản vi phạm tức thời | `auth.service.js`, `auth.middleware.js`, `AdminPage.jsx` | **Given** Admin bấm tạm ngưng tài khoản; **Then** `is_suspended = true`; mọi request mang token đó lập tức bị chặn với HTTP 401. |
| **REQ-ADM-07** | Thẩm quyền tra cứu toàn sàn và gỡ bỏ sự kiện vi phạm | `admin.controller.js`, `AdminPage.jsx` | **Given** sự kiện vi phạm; **When** Admin gỡ bỏ; **Then** sự kiện chuyển `CANCELLED` và kích hoạt luồng bảo vệ người mua vé. |
| **REQ-ADM-08** | Quản lý người dùng toàn sàn & Chặn phân quyền Admin | `auth.service.js`, `admin.service.js`, `AdminUsersTab.jsx` | **Given** Admin quản lý tài khoản; **Then** có thể tạo mới, xem danh sách, cập nhật thông tin, chuyển đổi qua lại giữa `ATTENDEE` và `ORGANIZER`; tuyệt đối không có quyền phân quyền người khác làm `ADMIN` (HTTP 403 Forbidden). |
| **REQ-ADM-09** | Quản lý & phát thông báo chung toàn sàn (Broadcast Announcements Full CRUD) | `announcements.service.js`, `AdminAnnouncementsTab.jsx` | **Given** Admin quản lý thông báo chung; **When** tạo mới, chỉnh sửa hoặc xóa; **Then** thực thi Full CRUD (GET, POST, PUT, DELETE) và phân phối in-app tới đúng nhóm đối tượng thụ hưởng. |
| **REQ-ADM-10** | Phân tách không gian điều hành nghiêm ngặt giữa Admin và Organizer | `App.jsx`, `events.routes.js`, `RoleGate` | **Given** Admin đăng nhập; **Then** giao diện chặn sang `/organizer`; backend không cấp quyền mặc định cho Admin vào CRUD sự kiện của BTC. |
| **REQ-ADM-11** | Trung tâm tiếp nhận & xử lý báo cáo vi phạm toàn sàn | `admin.controller.js`, `AdminReportsTab.jsx`, `AdminPage.jsx` | **Given** Admin quản lý báo cáo; **When** tra cứu và giải quyết khiếu nại; **Then** cập nhật trạng thái `INVESTIGATING`/`RESOLVED`/`DISMISSED` kèm ghi chú thẩm định minh bạch. |
| **REQ-SEC-01** | Xóa bỏ hoàn toàn backdoor xác thực token Base64 | `auth.middleware.js` | **Given** request gửi token Base64 không chữ ký; **Then** hệ thống từ chối ngay lập tức với HTTP 401 Unauthorized. |
| **REQ-SEC-02** | Khóa cổng đăng ký tự phong vai trò privileged | `auth.service.js` | **Given** gửi request đăng ký với `role: 'ORGANIZER'`; **Then** tài khoản tạo ra vẫn bị cưỡng chế là `role: 'ATTENDEE'`. |
| **REQ-SEC-03** | Phòng chống IDOR: Ngăn chặn duyệt vét thông tin qua biên lai | `orders.service.js` (`getDigitalReceipt`) | **Given** gọi `/api/orders/:id/receipt` không có xác thực; **Then** từ chối số ID nguyên đoán được, chỉ cho phép tra cứu qua `public_id` an toàn. |
| **REQ-SEC-04** | Khử trùng đầu vào chống tấn công XSS (Content Sanitization) | `sanitizer.middleware.js`, `EventDetailsPage.jsx` | **Given** nội dung mô tả chứa `<script>alert(1)</script>` hoặc SVG onload; **Then** bị bóc tách sạch sẽ trước khi lưu và hiển thị. |
| **REQ-SEC-05** | Giới hạn tần suất đặt giữ chỗ chống bot gom vé | `rate-limiter.middleware.js` | **Given** 1 IP gửi > 25 lượt giữ chỗ trong 1 phút; **Then** bị chặn ngay lập tức với HTTP 429 Too Many Requests. |
| **REQ-SEC-06** | Khóa kho vé nguyên tử đơn nhất chống bán vượt kho | `db.js`, `orders.service.js` | **Given** 50 khách cùng đặt 1 vé cuối cùng; **Then** duy nhất 1 khách thành công, 49 khách nhận 409 Conflict, kho vé về đúng 0. |
| **REQ-TECH-01**| Tiến trình nền 15s dọn đơn quá hạn giữ chỗ & phục hồi kho | `orders.service.js` (`cleanupExpiredReservations`) | **Given** đơn `RESERVED` quá 15 phút; **When** worker quét; **Then** đơn chuyển `EXPIRED`, kho vé và lượt mã giảm giá được phục hồi nguyên vẹn. |
| **REQ-TECH-02**| Sinh mã QR bằng vector SVG thuần (ISO/IEC 18004) | `qr.jsx` | **Given** tạo mã QR vé; **Then** kết xuất trực tiếp bằng mã vector `<svg>`, không dùng thẻ `<img>` ảnh raster PNG base64. |
| **REQ-TECH-03**| Bộ chuyển đổi thanh toán mô phỏng Online Sandbox Adapter | `orders.service.js`, `mock-server.js` | **Given** môi trường kiểm thử; **When** thanh toán đơn có phí; **Then** trả về URL mô phỏng có chữ ký xác thực HMAC-SHA256 chuẩn. |
| **REQ-TECH-04**| Tối ưu hóa chỉ mục cơ sở dữ liệu đáp ứng tải cao | `001_initial_schema.sql`, `006_audit_remediation_schema_fixes.sql` | **Given** truy vấn đơn hàng, vé và người tham dự dưới tải cao; **Then** thời gian phản hồi đạt dưới 50ms nhờ các chỉ mục B-tree tối ưu. |

---

## 8. QUY TRÌNH DUY TRÌ & CẬP NHẬT TÀI LIỆU (`AGENTS.md`)

1. **Nguyên Tắc Bản Duy Nhất (Single Canonical File):** Mọi sự thay đổi về mặt nghiệp vụ, luồng xử lý dữ liệu, định nghĩa API endpoints và cơ sở dữ liệu **bắt buộc phải được cập nhật trực tiếp vào duy nhất tệp tin `SPEC.md` này**.
2. **Tuyệt Đối Không Phân Nhánh Tài Liệu (No Duplicate Specs):** Nghiêm cấm tạo các tệp tin `SPEC_v2.md`, `SPEC_updated.md`, `SPEC_new.md` hoặc các tệp tóm tắt rời rạc cùng mục đích.
3. **Giá Trị Pháp Lý Của Tài Liệu (Source of Truth):** Trong trường hợp có sự mâu thuẫn giữa mã nguồn thực thi (Code), các bộ kiểm thử cũ (Legacy Tests) và tài liệu này, **nội dung quy định trong `SPEC.md` luôn là chuẩn mực cao nhất để điều chỉnh mã nguồn và các bài test tương ứng**.
4. **Nhật Ký Phiên Bản (Revision History):**
   - **Phiên bản 3.0.0-RELEASE:** Phiên bản đặc tả ban đầu.
   - **Phiên bản 3.1.0-CANONICAL-RECONSTRUCTED:** Tái cấu trúc toàn diện theo yêu cầu kiểm toán:
     - Giải quyết triệt để 20 điểm mâu thuẫn (SPEC-ISSUE-001 đến SPEC-ISSUE-020).
     - Đồng bộ hóa 100% mã yêu cầu nguyên tử giữa Phần 2 và Phần 7 (REQ-ATT-01..18, REQ-ORG-01..14, REQ-ADM-01..10, REQ-SEC-01..06, REQ-TECH-01..04).
     - Loại bỏ các gói hội viên SaaS Premium / MRR giả lập; thay thế bằng phân tích cơ cấu hạng vé và doanh thu ký quỹ thực tế.
     - Đồng bộ hóa nguyên tắc Open Seating: loại bỏ hoàn toàn ma trận chia ghế chi tiết trên sơ đồ và xuất CSV.
     - Định nghĩa phân quyền biên lai 2 tầng và vá lỗ hổng IDOR rò rỉ mã QR.
     - Chuẩn hóa máy trạng thái đơn hàng (RESERVED -> PENDING_PAYMENT -> COMPLETED -> REFUNDED) và vé tham dự (ACTIVE -> CANCELLED).
      - Tối ưu hóa kiến trúc nền tảng: Tập trung toàn diện vào phân phối vé, cổng thanh toán và quản trị sự kiện.
   - **Phiên bản 3.2.0-ARCHITECTURAL-SIMPLIFICATION:** Tái cấu trúc Clean Architecture, OOP & Tối giản hóa UI/UX:
     - **Frontend God Component Decomposition:** Giải thể các "God components" cồng kềnh (`OrganizerPage.jsx` từ 2,529 dòng giảm xuống 240 dòng - giảm 90.5%; `AdminPage.jsx` từ 1,421 dòng giảm xuống 155 dòng - giảm 89.1%; `CreateEventPage.jsx` từ 865 dòng giảm xuống 54 dòng - giảm 93.8%).
     - **Component Reusability Hierarchy:** Xây dựng hệ thống UI Components phân tách rõ ràng theo Single Responsibility Principle (SRP):
       - `components/common/`: `StatusBadge.jsx`, `DataTable.jsx`, `PageHeader.jsx`, `ConfirmModal.jsx`.
       - `components/events/`: `EventForm.jsx` (hợp nhất tạo & chỉnh sửa sự kiện, upload đa phương tiện, blog blocks, refund rules, hạng vé khởi tạo).
       - `components/organizer/`: `OrganizerEventsTab.jsx`, `OrganizerTiersTab.jsx`, `OrganizerPromosTab.jsx`, `OrganizerAttendeesTab.jsx`.
       - `components/admin/`: `AdminUsersTab.jsx`, `AdminEventsTab.jsx`, `AdminOrdersTab.jsx`, `AdminAnnouncementsTab.jsx`.
     - **Hợp nhất Router & Loại bỏ Điều hướng Dư thừa:** Định tuyến `/orders` tự động chuyển tiếp chuẩn tắc về `/my-tickets`; `/organizer/create` chuyển tiếp về `/organizer/events/new`.
     - **Loại bỏ Chức Năng Chuyển Nhượng Vé:** Xóa bỏ hoàn toàn chức năng chuyển nhượng vé (Ticket Transfer) trên toàn hệ thống frontend, backend và đặc tả, đảm bảo vé gắn liền duy nhất với danh tính người tham dự ban đầu, triệt tiêu nguy cơ đầu cơ và phe vé chợ đen.
     - **Loại bỏ Hoàn Toàn Phần Đang Xử Lý Đối Soát:** Triệt tiêu hoàn toàn tab "Đang xử lý / Đối soát" trên giao diện "Vé của tôi", tinh giản bộ lọc còn 2 tab chuẩn tắc ("Vé đang hiệu lực" và "Lịch sử mua hàng"), dọn dẹp các tiến trình nền đối soát tài chính, loại bỏ cấu hình cron không cần thiết và chuẩn hóa các nhãn báo cáo tài chính trên toàn hệ thống.
     - **Loại Bỏ Toàn Bộ Tính Năng Lưu / Yêu Thích Sự Kiện (Customer Favorites Removal):** Gỡ bỏ hoàn toàn tính năng lưu/yêu thích sự kiện của khách hàng (`FavoritesContext`, `useFavorites`, các nút thả tim `tkb-fav-btn` và `btn-favorite`), xóa các API `GET /events/favorites` và `POST /events/:id/favorite`, loại bỏ bảng `event_favorites` và dọn dẹp các lời gọi trong seeder/recommendation engine.
     - **Loại Bỏ Tab Điều Hướng Trùng Lặp "Tất Cả Sự Kiện" & Mục "Tổng Quan Tài Khoản" (Profile Quick-Links):** Xóa bỏ tab "Tất Cả Sự Kiện" trên thanh header điều hướng (`AttendeeLayout.jsx`) và drawer di động, đồng thời loại bỏ toàn bộ phần thẻ lối tắt "Tổng Quan Tài Khoản" trên trang [ProfilePage.jsx](frontend/src/pages/ProfilePage.jsx) nhằm tối giản hóa giao diện thông tin cá nhân.
     - **Triển Khai Hệ Thống Báo Cáo Vi Phạm & Khiếu Nại Toàn Diện (Reports Engine):** Cung cấp chức năng gửi báo cáo vi phạm cho Khán giả (`REQ-ATT-19`) và Ban tổ chức (`REQ-ORG-15`), tích hợp modal báo cáo tái sử dụng tại trang chi tiết sự kiện, vé đã mua và studio ban tổ chức; trang bị Trung tâm Quản lý & Xử lý Báo cáo (`REQ-ADM-11`, `AdminReportsTab.jsx`) cho Quản trị viên sàn với bộ lọc đa chiều và quy trình thẩm định, giải quyết hoặc bác bỏ khiếu nại minh bạch.
     - **Backend OOP Decomposition & Thin Service Architecture:** Giải thể các "God services" (`orders.service.js` từ 2,024 dòng giảm xuống 684 dòng - giảm 66.2%; `auth.service.js` từ 973 dòng giảm xuống 420 dòng - giảm 56.8%).
     - **Domain Services Extraction:** Trích xuất các Domain Services chuyên biệt:
       - `RefundService`: Quản trị chính sách hoàn tiền (`RefundPolicy` Value Object), kiểm tra điều kiện hoàn vé người mua, xử lý hoàn tiền ký quỹ và Mass Refund toàn sự kiện.
       - `PaymentService`: Xác thực thanh toán trực tuyến 100%, bảo mật Webhook HMAC-SHA256, phát hành vé điện tử & mã barcode nguyên tử, ghi nhận doanh thu ký quỹ.
       - `AttendeeService`: Quản trị danh sách người tham dự, cấp vé mời danh dự (Guest Pass) và đồng bộ trạng thái vé tham dự.
       - `AdminService`: Quản trị người dùng toàn sàn, nâng/hạ vai trò, tạm ngưng/mở lại tài khoản, thống kê số liệu sàn.
       - `order-store.js`: Lưu trữ trạng thái bộ nhớ đệm dự phòng đơn nhất.
     - **Bảo toàn 100% Tính Đúng đắn & An toàn Hệ thống:** Đạt 148/148 bài test E2E vượt qua tự động, 54/54 bài test database & stress concurrency vượt qua tuyệt đối (0 lỗi overselling, 0 deadlock, 0 rò rỉ kết nối). Tuân thủ nghiêm ngặt nguyên tắc tệp duy nhất theo `AGENTS.md`.
   - **Phiên bản 3.3.0-NEWS-AND-ORGANIZER-POSTS-INTEGRATION (Hiện tại):** Tích hợp phân hệ Tin tức, Bảng tin Ban tổ chức và Loại bỏ hoàn toàn giỏ hàng:
     - **Loại Bỏ Hoàn Toàn Giỏ Hàng (Cart Removal):** Xóa bỏ hoàn toàn khái niệm và thành phần giỏ hàng (`CartContext.jsx`, `.cart-nav-badge`, `.cart-summary-block`, mẫu minh họa `empty-cart`), chuyển đổi hoàn toàn sang luồng đặt giữ chỗ trực tiếp từng sự kiện thông qua `BookingContext.jsx` và cập nhật `REQ-ATT-05` (Direct Multi-tier Reservation).
     - **Cổng Bảng Tin Công Khai Dành Cho Khách Tham Dự (`REQ-ATT-20`):** Bổ sung chuyên trang Tin Tức (`/news`, `/news/:id`), hỗ trợ khán giả xem các bài viết, thông báo chính thức, cẩm nang và lịch trình do Ban tổ chức đăng tải; tích hợp bộ lọc danh mục (`ANNOUNCEMENT`, `SCHEDULE`, `PROMO`, `GUIDE`, `GENERAL`), tìm kiếm từ khóa, đếm lượt xem (`views_count`), ghim bài viết quan trọng (`is_pinned`), và chuyển hướng nhanh sang sự kiện liên quan để mua vé.
     - **Không Gian Quản Lý Bài Viết Ban Tổ Chức (`REQ-ORG-12`):** Cung cấp công cụ quản lý bài đăng Full CRUD cho Ban tổ chức trong Organizer Studio (`/organizer` tab "Bài Đăng & Tin Tức" và sub-tab sự kiện), hỗ trợ thêm mới, chỉnh sửa, ghim bài và xóa bài kèm hộp thoại xác nhận an toàn (`ConfirmModal`). Cưỡng chế kiểm tra quyền tác giả đa người thuê (Multi-Tenancy).
     - **Mở Rộng Cơ Sở Dữ Liệu & API Contracts:** Bổ sung bảng `news_posts` (Mục 4.10) với các chỉ mục tăng tốc; chuẩn hóa phân hệ API `/api/news` (Mục 5.7) bao gồm `GET /api/news`, `GET /api/news/my`, `GET /api/news/:id`, `POST /api/news`, `PUT /api/news/:id`, `DELETE /api/news/:id`.
     - **Đồng Bộ Ma Trận Truy Xuất (Section 7):** Bổ sung và đồng bộ 54/54 yêu cầu nguyên tử chuẩn mực (`REQ-ATT-05` cập nhật, `REQ-ATT-19`, `REQ-ATT-20`, `REQ-ORG-12`, `REQ-ORG-15`, `REQ-ADM-11`).
