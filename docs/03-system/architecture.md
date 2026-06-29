# Kiến trúc hệ thống

## Tầng ứng dụng

```
Next.js (Vercel / CF / VPS) → Server Actions / API Routes → Service Layer → Drizzle → Neon PostgreSQL
                                                                    ↓
                                                          Google Sheets API (OAuth)
```

## Thành phần

| Thành phần | Công nghệ |
|------------|-----------|
| Frontend | Next.js App Router, shadcn/ui |
| Auth | NextAuth Credentials (1 admin) |
| ORM | Drizzle |
| Database | Neon PostgreSQL |
| Báo cáo | Google Sheets sync (OAuth) |
| Cron | Vercel Cron → `/api/cron/sync-sheets` |

## Bảo mật
- Toàn bộ route dashboard yêu cầu đăng nhập (middleware)
- `/parent/*` công khai qua token
- Credentials và OAuth secrets trong env hosting, không commit

## Deploy

Quy trình đầy đủ (Vercel, Cloudflare, VPS, migrate production): **[deploy.md](deploy.md)**

Tóm tắt:
1. Neon production + `npm run db:migrate`
2. Import Vercel từ GitHub, set env
3. Google OAuth redirect production
4. Liên kết Sheets trong app
