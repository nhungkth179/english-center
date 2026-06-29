# Quy trình deploy & hạ tầng

Tài liệu này mô tả toàn bộ hạ tầng, deploy lần đầu, migrate schema/dữ liệu lên production, và lộ trình chuyển sang VPS sau này.

## Sơ đồ hạ tầng

```mermaid
flowchart TB
  subgraph users [Người dùng]
    Teacher[Giáo viên / Admin]
    Parent[Phụ huynh - link token]
  end

  subgraph hosting [Hosting - chọn một]
    Vercel[Vercel Hobby]
    CF[Cloudflare Pages - tùy chọn]
    VPS[VPS - tương lai]
  end

  subgraph app [Next.js App]
    Web[App Router + Server Actions]
    API[API Routes / Cron]
  end

  subgraph data [Dữ liệu]
    Neon[(Neon PostgreSQL)]
    Sheets[Google Sheets - OAuth]
  end

  Teacher --> hosting
  Parent --> hosting
  hosting --> app
  Web --> Neon
  API --> Neon
  API --> Sheets
```

## Thành phần hệ thống

| Thành phần | Vai trò | Gợi ý gói free |
|------------|---------|----------------|
| **Hosting** | Chạy Next.js, API, cron | Vercel Hobby (khuyến nghị) hoặc Cloudflare Pages |
| **Database** | Source of truth | Neon Free (qua [neon.tech](https://neon.tech) hoặc Vercel Marketplace) |
| **Auth** | 1 admin (Credentials) | Env `ADMIN_*` + `AUTH_SECRET` trên hosting |
| **Google Sheets** | Báo cáo, sync 1 chiều | Google Cloud OAuth (free) |
| **Git** | Source code, CI | GitHub |
| **Domain** | Tùy chọn | Vercel subdomain hoặc domain riêng |

### Khuyến nghị nền tảng

| Nền tảng | Phù hợp? | Ghi chú |
|----------|----------|---------|
| **Vercel Hobby** | Có — **ưu tiên** | Next.js 16 native, cron trong `vercel.json`, env dễ quản lý |
| **Cloudflare Pages** | Có — phức tạp hơn | Cần adapter (OpenNext); cron phải dùng Worker/Cron Trigger riêng |
| **VPS** | Sau này | Docker + Nginx/Caddy; DB vẫn có thể giữ Neon hoặc self-host Postgres |

---

## Môi trường

| Môi trường | Database | Hosting | Mục đích |
|------------|----------|---------|----------|
| **Local** | Neon dev branch hoặc DB dev riêng | `npm run dev` | Phát triển |
| **Preview** | Cùng dev DB hoặc branch Neon | Vercel Preview Deploy | Test PR |
| **Production** | Neon production branch / project riêng | Vercel Production | Dùng thật |

**Neon branching (khuyến nghị):**

- 1 project Neon, 2 branch: `development` + `production`
- Local `.env.local` → connection string branch **development**
- Vercel Production → connection string branch **production**

Tránh dùng chung một DB cho dev và production.

---

## Biến môi trường production

Xem mẫu [`.env.example`](../../.env.example). Trên Vercel: **Project → Settings → Environment Variables**.

| Biến | Bắt buộc | Mô tả |
|------|----------|--------|
| `DATABASE_URL` | Có | Connection string Neon **production** |
| `AUTH_SECRET` | Có | `openssl rand -base64 32` — khác local |
| `AUTH_URL` | Có | URL production, vd `https://english-center.vercel.app` |
| `ADMIN_EMAIL` | Có | Email đăng nhập |
| `ADMIN_PASSWORD` | Có | Mật khẩu mạnh — **khác local** |
| `GOOGLE_CLIENT_ID` | Có (Sheets) | OAuth client |
| `GOOGLE_CLIENT_SECRET` | Có (Sheets) | OAuth secret |
| `CRON_SECRET` | Có (cron) | Chuỗi ngẫu nhiên; Vercel gửi `Authorization: Bearer ...` |

Không commit `.env.local`. Không đặt secret trong git.

---

## Deploy lần đầu (Vercel — khuyến nghị)

### Phase 0 — Chuẩn bị

- [ ] Repo trên GitHub
- [ ] Tài khoản [Vercel](https://vercel.com) + [Neon](https://neon.tech)
- [ ] Google Cloud project + OAuth client (xem [sheets-sync.md](sheets-sync.md))

### Phase 1 — Database production

1. Tạo Neon project (hoặc branch `production`)
2. Copy **connection string** (PostgreSQL, `?sslmode=require`)
3. Trên máy dev (có `DATABASE_URL` production tạm thời **hoặc** chạy từ CI):

```bash
# Gán DATABASE_URL production vào shell một lần, rồi:
npm run db:migrate
```

4. Xác nhận bảng đã tạo: `npm run db:studio` hoặc Neon SQL Editor

**DB trống lần đầu:** chỉ cần `db:migrate`.

**DB đã có schema từ push cũ:** `npm run db:baseline` rồi `db:migrate` (xem [migrations.md](migrations.md)).

### Phase 2 — Import dữ liệu (nếu có data local)

App có export JSON (**Báo cáo → Tải backup JSON**). Hiện **chưa có** import tự động — chọn một trong các cách:

| Cách | Khi nào dùng |
|------|----------------|
| **A. Nhập lại thủ công** | Ít học viên, lần đầu go-live |
| **B. Neon copy branch** | Dev và prod cùng project Neon — duplicate branch dev → prod trước khi tách |
| **C. SQL insert thủ công** | Từ backup JSON → script one-off (tự viết khi cần) |
| **D. Giữ nguyên Neon dev làm prod** | Chỉ khi một mình dùng, chấp nhận không tách môi trường |

**Quy trình an toàn (B — Neon branch):**

1. Trên Neon: tạo branch `production` từ `development` (copy data + schema)
2. Lấy connection string branch `production` → gán Vercel
3. Chạy `db:migrate` trên production (nếu có migration mới chưa áp dụng)
4. Tạo branch `development` mới cho dev sau này (trống hoặc seed nhỏ)

### Phase 3 — Vercel project

1. **Add New Project** → Import GitHub repo
2. Framework: Next.js (auto-detect)
3. **Environment Variables** — thêm tất cả biến ở bảng trên cho **Production** (và Preview nếu cần)
4. **Build Command** (tùy chọn — chạy migrate mỗi deploy):

```bash
npm run db:migrate && npm run build
```

Cần `DATABASE_URL` available lúc build. Nếu không muốn migrate trong build, chạy migrate thủ công trước mỗi deploy có đổi schema.

5. Deploy → mở URL `https://<project>.vercel.app`

### Phase 4 — Google OAuth production

1. Google Cloud → OAuth client → **Authorized redirect URIs**:
   - `https://<domain-production>/api/google/sheets/callback`
2. Cập nhật `AUTH_URL` trên Vercel = URL production
3. Redeploy nếu đổi env
4. Trong app: **Báo cáo** → Liên kết Google → chọn spreadsheet

### Phase 5 — Cron sync Sheets

`vercel.json` đã cấu hình:

- Path: `/api/cron/sync-sheets`
- Schedule: `0 19 * * *` UTC ≈ **02:00 sáng VN**

Trên Vercel:

- [ ] Set `CRON_SECRET` (Production)
- [ ] Hobby plan: cron chạy được (giới hạn theo policy Vercel — đủ cho 1 job/ngày)

**Kiểm tra thủ công:**

```bash
curl -H "Authorization: Bearer <CRON_SECRET>" \
  https://<domain>/api/cron/sync-sheets
```

### Phase 6 — Smoke test production

- [ ] Đăng nhập `/login`
- [ ] CRUD học viên / lớp / buổi / điểm danh
- [ ] Học phí hiển thị đúng
- [ ] Liên kết Google Sheets + sync thủ công
- [ ] Tải backup JSON
- [ ] Link phụ huynh `/parent/[token]` (không cần login)

---

## Deploy bản cập nhật (routine)

```mermaid
flowchart LR
  A[Code + migration SQL] --> B[PR / merge main]
  B --> C{Đổi schema?}
  C -->|Có| D[npm run db:migrate trên prod]
  C -->|Không| E[Push / auto deploy]
  D --> E
  E --> F[Smoke test]
```

1. Dev local → `npm run db:generate` (nếu đổi schema) → commit `drizzle/`
2. Merge vào `main`
3. **Trước hoặc trong deploy:** `npm run db:migrate` với `DATABASE_URL` production
4. Vercel auto-deploy từ `main`
5. Kiểm tra nhanh dashboard + 1 flow quan trọng

**Thứ tự quan trọng khi có migration breaking:** migrate DB **trước** khi code mới xử lý schema mới (hoặc deploy code tương thích ngược trước).

---

## Cloudflare Pages (tùy chọn)

Next.js 16 trên Cloudflare **không** deploy trực tiếp như Vercel. Cần:

1. Adapter [@opennextjs/cloudflare](https://opennext.js.org/cloudflare) hoặc tương đương
2. Build output Workers-compatible
3. **Cron:** tạo Cloudflare Worker + Cron Trigger gọi `GET /api/cron/sync-sheets` với header `Authorization`
4. Env vars trên Cloudflare Dashboard
5. `DATABASE_URL` Neon vẫn dùng được (serverless driver HTTP)

**Hạn chế free:** giới hạn request Workers, không có cron tích hợp sẵn như Vercel.

→ Nếu chưa cần CF, dùng **Vercel** để giảm công sức.

---

## Lộ trình VPS (sau này)

```mermaid
flowchart TB
  Internet --> Proxy[Nginx / Caddy]
  Proxy --> Next[Next.js - Node hoặc Docker]
  Next --> Neon[(Neon - giữ nguyên)]
  Next --> Google[Google APIs]
  Cron[System cron hoặc container] -->|curl + CRON_SECRET| Next
```

### Checklist chuyển VPS

1. **Dockerfile** — `npm run build` + `npm run start` (port 3000)
2. **Reverse proxy** — HTTPS (Let's Encrypt), proxy tới `localhost:3000`
3. **Env file** — `/etc/english-center.env`, không commit
4. **Migrate:** `docker compose run --rm app npm run db:migrate` hoặc chạy trước deploy
5. **Cron:** crontab trên VPS:

```cron
0 19 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://your-domain/api/cron/sync-sheets
```

6. **DB:** giữ Neon (đơn giản) hoặc chuyển Postgres trên VPS + `pg_dump`/`pg_restore`
7. Cập nhật Google OAuth redirect URI + `AUTH_URL`

---

## Backup & khôi phục

| Việc | Cách |
|------|------|
| Backup định kỳ | **Báo cáo → Tải backup JSON** (thủ công) |
| Backup Neon | Neon console → branch backup / PITR (tùy plan) |
| Trước migration lớn | Backup JSON + snapshot Neon branch |
| Khôi phục | Chưa có import UI — restore qua SQL/script hoặc nhập lại |

---

## Bảo mật production

- Mật khẩu admin mạnh, khác môi trường dev
- `AUTH_SECRET` và `CRON_SECRET` ngẫu nhiên, riêng production
- Backup JSON chứa OAuth refresh token — lưu an toàn
- HTTPS bắt buộc (Vercel/CF tự có)
- Không log `DATABASE_URL` / secrets trong CI

---

## Xử lý sự cố

| Triệu chứng | Hướng xử lý |
|-------------|-------------|
| 500 sau deploy | Xem Vercel Logs; thường thiếu env hoặc chưa `db:migrate` |
| `column ... does not exist` | Chạy `npm run db:migrate` trên production |
| OAuth redirect mismatch | Khớp `AUTH_URL` và redirect URI trên Google Cloud |
| Cron không chạy | Kiểm tra `CRON_SECRET`, plan Vercel, đã liên kết Sheets chưa |
| Sheets sync lỗi token | **Báo cáo** → Ngắt liên kết → Liên kết lại Google |

---

## Tài liệu liên quan

- [Kiến trúc](architecture.md)
- [Migrations DB](migrations.md)
- [Google Sheets OAuth](sheets-sync.md)
- [Data model](data-model.md)
