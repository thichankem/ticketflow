# TicketFlow

> Nền tảng phân phối và quản lý vé sự kiện trực tuyến — **React + Vite**, **Node.js / Express** và **PostgreSQL**.

![React](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-111827?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169e1?style=flat-square&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

## Tính năng chính

- **Người tham dự:** Tìm kiếm sự kiện, giữ chỗ & đặt vé QR, thanh toán (VietQR / PayOS / VNPay), quản lý vé (`/my-tickets`), xem tin tức và theo dõi nghệ sĩ (`/stars`).
- **Ban tổ chức (`/organizer`):** Tạo và quản lý sự kiện, hạng vé, mã giảm giá, danh sách người tham dự, xuất báo cáo Excel, đăng tin tức & hồ sơ nghệ sĩ.
- **Quản trị sàn (`/admin`):** Kiểm duyệt sự kiện, quản lý người dùng, thống kê & kiểm toán tài chính, xử lý báo cáo, phát thông báo toàn sàn và hoàn tiền hàng loạt.

## Khởi chạy nhanh (Local)

**Yêu cầu:** Node.js `>= 18` và PostgreSQL `15+` *(cụm local đi kèm dùng PostgreSQL 17 trên Windows)*.

### 1. Cài đặt & Khởi động Database

```bash
npm install
npm run db:local:start
```

<details>
<summary>Tùy chọn: Nạp từ SQL dump (macOS / Linux / Docker / pgAdmin / DBeaver)</summary>

1. Tạo database `ticketflow` trên PostgreSQL của bạn.
2. Nạp schema và dữ liệu mẫu từ `backend/database/local_dump.sql`:

```bash
psql -h 127.0.0.1 -p 5432 -U postgres -d ticketflow -f backend/database/local_dump.sql
```

*(Hoặc xóa `backend/database/.pgdata` rồi chạy `npm run db:local:setup` để khởi tạo cluster mới, chạy migrations và seed lại).*

</details>

- **Kết nối mặc định:** `127.0.0.1:5432` · DB `ticketflow` · `postgres` / `postgres`. Không bắt buộc tạo `backend/.env` khi chạy local; copy từ [backend/.env.example](backend/.env.example) khi cấu hình Supabase, SMTP hoặc PayOS.
- **Lưu ý Git:** Chạy `npm run db:local:stop` trước khi `git commit` nếu có khởi chạy cụm DB từ `backend/database/.pgdata/`.

### 2. Chạy Backend & Frontend

Mở 2 terminal riêng biệt:

```bash
# Terminal 1 — Backend API (http://localhost:3000/api)
npm start
# Hoặc chế độ hot-reload: npm run dev --workspace=backend

# Terminal 2 — Frontend Vite (http://localhost:5173, proxy /api -> :3000)
npm run dev --workspace=frontend
```

> Kiểm tra trạng thái local DB: `npm run db:local:status --workspace=backend` *(hoặc giữ DB chạy foreground bằng `node backend/database/scripts/local-db.js run`)*.

## Tài khoản mẫu

Đăng nhập tại `http://localhost:5173/login`:

| Vai trò | Email | Mật khẩu | Trang đích |
| --- | --- | --- | --- |
| **Quản trị viên** (`ADMIN`) | `admin@ticketflow.local` | `password123` | `/admin` |
| **Ban tổ chức** (`ORGANIZER`) | `organizer@ticketflow.local` | `password123` | `/organizer` |
| **Người tham dự** (`ATTENDEE`) | `attendee@ticketflow.local` | `password123` | `/` |
| **Soát vé** (`ATTENDEE`) | `scanner@ticketflow.local` | `password123` | `/` |

> Các tài khoản dev `admin@ticketflow.test`, `organizer@ticketflow.test`, `attendee@ticketflow.test` dùng mật khẩu `BootstrapPass123!`.

## Cấu trúc & Scripts

```text
ticketflow/
├── frontend/          # React 18 + Vite 5 SPA
├── backend/           # Express API, controllers, services & tests
│   └── database/      # Migrations, seeders, local_dump.sql & .pgdata/
├── assets/            # Tài nguyên tĩnh (SVG banner, illustration, news, stars & PDF)
├── tests/             # Bộ kiểm thử E2E (tests/run-e2e.js)
└── vercel.json        # Cấu hình deploy Frontend + Backend Serverless & Cron
```

| Lệnh | Mô tả |
| --- | --- |
| `npm run build` | Build production cho frontend (`frontend/dist`) |
| `npm run db:local:start` / `stop` | Khởi động / dừng cụm PostgreSQL local |
| `npm run db:local:setup` | Khởi tạo DB, chạy toàn bộ migrations và seed dữ liệu |
| `npm test` | Chạy bộ kiểm thử E2E (`tests/run-e2e.js`) |
| `npm test --workspace=backend` | Chạy kiểm thử backend (`backend/tests/*.test.js`) |
