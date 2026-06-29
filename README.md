# English Center

Ứng dụng quản lý giảng dạy cho trung tâm/lớp tiếng Anh (~40–50 học viên).

## Stack

- Next.js 16 + TypeScript
- Drizzle ORM + Neon PostgreSQL (qua Vercel Marketplace)
- NextAuth (1 tài khoản giáo viên)
- shadcn/ui + Tailwind CSS
- Google Sheets sync (Phase 4)

## Bắt đầu

1. Copy `.env.example` thành `.env.local` và điền biến môi trường
2. Cài Neon từ [Vercel Marketplace](https://vercel.com/marketplace/neon) hoặc neon.tech
3. Chạy migration:
   - DB mới: `npm run db:migrate`
   - DB đã có dữ liệu (từ `db:push` trước đây): `npm run db:baseline` rồi `npm run db:migrate`
4. Dev server: `npm run dev`

## Scripts

- `npm run dev` — chạy local
- `npm run build` — build production
- `npm run db:generate` — tạo migration SQL từ schema
- `npm run db:migrate` — áp dụng migration (khuyến nghị)
- `npm run db:baseline` — đánh dấu migration cho DB đã tồn tại (một lần)
- `npm run db:push` — đẩy schema trực tiếp (dev, có thể cần xác nhận)
- `npm run db:studio` — Drizzle Studio
- `npm run sync:sheets` — sync dữ liệu lên Google Sheets (cần cấu hình `GOOGLE_*`)

## Google Sheets

Xem hướng dẫn setup OAuth: [`docs/03-system/sheets-sync.md`](docs/03-system/sheets-sync.md)

Trong app: **Báo cáo** → **Liên kết Google Sheets** → chọn spreadsheet → **Sync ngay**

## Tài liệu

Xem thư mục `docs/` — business rules, data model, kiến trúc hệ thống.

**Deploy production:** [`docs/03-system/deploy.md`](docs/03-system/deploy.md)
