# Tổng quan nghiệp vụ

## 1. Mục đích

Hệ thống hỗ trợ **một giáo viên/admin** quản lý toàn bộ hoạt động giảng dạy tiếng Anh: học viên, lớp, lịch buổi học, điểm danh, tiến độ, ghi chú phụ huynh và học phí theo buổi tham gia.

## 2. Phạm vi

### MVP (Phase 1–3)
- Chỉ giáo viên đăng nhập và thao tác
- Phụ huynh nhận thông tin qua Zalo/email (copy từ app)
- ~40–50 học viên, có thể mở rộng

### Tương lai (Phase 4+)
- Sync Google Sheets để báo cáo/pivot
- Portal phụ huynh read-only
- Nhắc học phí tự động

## 3. Stakeholders

| Vai trò | Mô tả |
|---------|--------|
| Giáo viên (Admin) | Người vận hành hệ thống hàng ngày |
| Phụ huynh | Nhận báo cáo, không đăng nhập ở MVP |
| Học viên | Đối tượng được quản lý (entity) |

## 4. Quy trình nghiệp vụ end-to-end

```
Đăng ký học viên → Xếp lớp → Tạo buổi học → Điểm danh
       → Ghi tiến độ / note PH → Tính học phí theo buổi → Ghi nhận thanh toán
```

## 5. Nguyên tắc dữ liệu

- **PostgreSQL (Neon)** là nguồn sự thật
- **Google Sheets** là lớp báo cáo (sync một chiều từ DB)
- Không chỉnh sửa dữ liệu nghiệp vụ trực tiếp trên Sheets
