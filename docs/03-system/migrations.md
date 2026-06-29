# Database migrations

Schema Drizzle: [`src/lib/db/schema.ts`](../../src/lib/db/schema.ts)  
File SQL: thư mục [`drizzle/`](../../drizzle/)

## Quy trình khi đổi schema

1. Sửa `src/lib/db/schema.ts`
2. Tạo file migration:
   ```bash
   npm run db:generate
   ```
3. Kiểm tra SQL trong `drizzle/XXXX_*.sql`
4. Áp dụng lên database:
   ```bash
   npm run db:migrate
   ```

## Lệnh

| Lệnh | Mục đích |
|------|----------|
| `npm run db:generate` | Sinh migration SQL từ diff schema |
| `npm run db:migrate` | Chạy migration chưa áp dụng (không cần terminal tương tác) |
| `npm run db:baseline` | DB **đã có sẵn** bảng — đánh dấu migration hiện tại là đã chạy, không chạy lại SQL |
| `npm run db:push` | Đồng bộ trực tiếp schema → DB (dev nhanh; có thể hỏi xác nhận xóa cột) |
| `npm run db:studio` | Drizzle Studio |

## Setup lần đầu

**Database mới (trống):**

```bash
npm run db:migrate
```

**Database đã dùng `db:push` hoặc script cũ (đã có bảng `students`, …):**

```bash
npm run db:baseline   # một lần
npm run db:migrate    # các migration mới sau này
```

## Deploy (Vercel / CI)

Chạy migrate với `DATABASE_URL` của môi trường đích:

```bash
npm run db:migrate
```

Có thể gộp vào Vercel Build Command:

```bash
npm run db:migrate && npm run build
```

Quy trình deploy đầy đủ: [deploy.md](deploy.md)

## Lưu ý

- Driver Neon HTTP **không hỗ trợ transaction** — nếu migration giữa chừng lỗi, cần sửa DB / migration thủ công.
- Luôn commit thư mục `drizzle/` (SQL + `meta/_journal.json`) vào git.
- Ưu tiên `db:generate` + `db:migrate` thay vì `db:push` trên môi trường shared/production.
