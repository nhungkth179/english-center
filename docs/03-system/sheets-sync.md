# Google Sheets Sync

## Tổng quan

Dữ liệu sync **một chiều**: PostgreSQL (Neon) → Google Sheets.

Giáo viên **liên kết tài khoản Google** qua OAuth (không cần Service Account). Token được lưu trong DB để cron sync tự động.

Sheets dùng để trực quan hóa (pivot, chart, in báo cáo). Không chỉnh sửa dữ liệu nghiệp vụ trên Sheets.

## Các tab

| Tab | Nội dung |
|-----|----------|
| `Students` | Học viên, SĐT, phụ huynh, trạng thái |
| `Class_Roster` | Học viên theo lớp + khóa học + học phí/buổi |
| `Attendance_Monthly` | Điểm danh tháng hiện tại |
| `Fee_Summary` | Học phí tháng + công nợ |
| `Sync_Log` | Thời điểm sync gần nhất |

## Setup (lần đầu)

### 1. Google Cloud OAuth Client

1. Vào [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project → APIs & Services → Enable **Google Sheets API**
3. OAuth consent screen → External (hoặc Internal nếu Workspace) → thêm scope `.../auth/spreadsheets`
4. Credentials → Create **OAuth client ID** → Application type: **Web application**
5. Authorized redirect URIs:
   - Local: `http://localhost:3000/api/google/sheets/callback`
   - Production: `https://your-domain.vercel.app/api/google/sheets/callback`
6. Copy **Client ID** và **Client secret**

### 2. Biến môi trường (server)

```env
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
AUTH_URL=http://localhost:3000
CRON_SECRET=random-secret-for-vercel-cron
```

`AUTH_URL` (hoặc `NEXTAUTH_URL`) dùng để tạo redirect URI OAuth.

### 3. Migration database

Bảng `google_sheets_connections` lưu refresh token và spreadsheet ID:

```bash
npm run db:generate
npm run db:migrate
```

### 4. Liên kết trong app

1. Đăng nhập app → **Báo cáo**
2. **Liên kết Google Sheets** → đăng nhập Google → cấp quyền
3. Dán link spreadsheet có sẵn **hoặc** **Tạo spreadsheet mới**
4. **Sync Google Sheets ngay**

### 5. Sync tự động (Vercel)

Cron `0 19 * * *` (UTC) ≈ **02:00 sáng VN** — cần đã liên kết Google + chọn spreadsheet.

Thêm `CRON_SECRET` trên Vercel. Cron gọi `/api/cron/sync-sheets` với header `Authorization: Bearer <CRON_SECRET>`.

CLI: `npm run sync:sheets` (cần đã liên kết trong DB).

## Chi tiết kỹ thuật

- OAuth: [`src/lib/sheets/oauth.ts`](../../src/lib/sheets/oauth.ts)
- Lưu token: [`src/lib/sheets/connection.ts`](../../src/lib/sheets/connection.ts)
- Sync: [`src/lib/sheets/sync.ts`](../../src/lib/sheets/sync.ts)
- Routes: `/api/google/sheets/connect`, `/api/google/sheets/callback`
- Cron: [`src/app/api/cron/sync-sheets/route.ts`](../../src/app/api/cron/sync-sheets/route.ts)

## Lưu ý bảo mật

- Refresh token nằm trong DB — backup JSON có chứa token; giữ file backup an toàn.
- Thu hồi quyền: Google Account → Security → Third-party access, hoặc **Ngắt liên kết** trong app.
- App ở chế độ **Testing** trên Google Cloud chỉ cho phép user đã thêm vào Test users.
