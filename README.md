# TicketFlow

Nền tảng phân phối và quản lý vé sự kiện trực tuyến (React + Vite frontend, Node.js/Express backend, PostgreSQL).

## Mở nhanh Local Database

Dự án đi kèm cả cụm dữ liệu PostgreSQL local (`backend/database/.pgdata/`, PostgreSQL 17 trên Windows) **và** bản sao lưu SQL chuẩn (`backend/database/local_dump.sql`) để người khác có thể mở database bằng nhiều cách:

### Cách 1: Chạy trực tiếp cụm PostgreSQL local có sẵn (Windows + PostgreSQL 17)

1. Cài dependencies:
   ```bash
   npm install
   ```
2. (Tùy chọn) Tạo `backend/.env` từ `backend/.env.example` — nếu chưa tạo `.env`, backend tự dùng cấu hình local mặc định (`127.0.0.1:5432`, DB `ticketflow`, user/password `postgres`/`postgres`).
3. Khởi động local PostgreSQL từ `backend/database/.pgdata/`:
   ```bash
   npm run db:local:start
   ```
4. Dừng local PostgreSQL khi xong:
   ```bash
   npm run db:local:stop
   ```

> **Lưu ý:** Vì `backend/database/.pgdata/` được track trong Git, hãy chạy `npm run db:local:stop` trước khi `git commit` nếu bạn có chạy DB ở máy cá nhân.

### Cách 2: Nạp từ file SQL dump (Mọi hệ điều hành & mọi phiên bản PostgreSQL 15+)

Nếu máy bạn dùng macOS, Linux, Docker, pgAdmin/DBeaver hoặc phiên bản PostgreSQL khác 17:

1. Tạo database `ticketflow` trên PostgreSQL của bạn.
2. Nạp toàn bộ schema + dữ liệu mẫu từ `backend/database/local_dump.sql`:
   ```bash
   psql -h 127.0.0.1 -p 5432 -U postgres -d ticketflow -f backend/database/local_dump.sql
   ```
   *(Hoặc xóa thư mục `backend/database/.pgdata` rồi chạy `npm run db:local:setup` để tự khởi tạo cluster mới, chạy toàn bộ migrations và seeder).*

### Thông tin kết nối Local Database (pgAdmin / DBeaver / TablePlus)

- **Host:** `127.0.0.1` (hoặc `localhost`)
- **Port:** `5432`
- **Database:** `ticketflow`
- **Username:** `postgres`
- **Password:** `postgres`

### Tài khoản mẫu trong dữ liệu local

- **Admin:** `admin@ticketflow.local` / `password123` (hoặc `admin@ticketflow.test` / `BootstrapPass123!`)
- **Organizer:** `organizer@ticketflow.local` / `password123` (hoặc `organizer@ticketflow.test` / `BootstrapPass123!`)
- **Attendee:** `attendee@ticketflow.local` / `password123` (hoặc `attendee@ticketflow.test` / `BootstrapPass123!`)

## Chạy ứng dụng (Backend + Frontend)

```bash
# Terminal 1: Backend API (http://localhost:3000)
npm start

# Terminal 2: Frontend dev server (http://localhost:5173)
npm run dev --workspace=frontend
```

## Tài nguyên hình ảnh & tài liệu

- `generated_assets/`: Toàn bộ 800 ảnh SVG (banner sự kiện, cover sự kiện, ảnh tin tức, avatar & wallpaper nghệ sĩ) + 201 tài liệu PDF + `stars/stars_asset_catalog.json`.
- `database/scripts/generate_star_assets.py`: Script sinh tài nguyên ảnh nghệ sĩ/ngôi sao.
- `backend/public/documents/handbook.pdf` & `backend/generated_assets/handbook.pdf`: Tài liệu cẩm nang tĩnh.
- `backend/database/scripts/deploy-full-supabase.js`: Script chuyển đổi SVG sang WebP và đồng bộ lên Supabase Storage khi triển khai cloud.
