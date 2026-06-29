# Parent Portal (read-only)

## Tổng quan

Cho phép phụ huynh xem thông tin học viên qua **link có token** — không cần đăng nhập.

## Tạo link

1. Vào **Học viên** → chọn học viên
2. Mục **Link xem cho phụ huynh** → **Tạo link mới**
3. Copy link gửi qua Zalo

URL dạng: `/parent/{token}`

## Nội dung phụ huynh xem được

- Chuyên cần tháng hiện tại
- Học phí tháng + công nợ
- Ghi chú gần đây từ giáo viên

Không hiển thị: SĐT nội bộ, công cụ chỉnh sửa.

## API (chuẩn bị tích hợp)

```
GET /api/parent/{token}
```

Trả JSON cùng dữ liệu trang portal. Dùng cho app mobile / Zalo mini app sau này.

## Bảo mật

- Token ngẫu nhiên 48 ký tự hex
- Có thể **thu hồi** link bất cứ lúc nào
- Hỗ trợ `expires_at` trong schema (chưa bật UI mặc định)
- Route `/parent/*` không yêu cầu đăng nhập admin

## Database

Bảng `parent_access_tokens` — chạy `npm run db:push` sau khi cập nhật schema.
