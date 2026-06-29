# Business Rules

## Học viên & lớp
- Một học viên có thể enroll nhiều lớp đồng thời
- `Enrollment.status`: `active` | `paused` | `completed`
- Lớp có thể gắn tùy chọn một **Khóa học** (`course_id`); cấp độ nằm trên khóa

## Lịch học
- Mỗi buổi học là một `Session` riêng — không bắt buộc lặp tuần
- Loại buổi (`session_type`): `group` | `one_on_one` | `makeup`
- Có thể tạo chuỗi buổi (template) nhưng lưu thành từng session để chỉnh độc lập
- Trạng thái buổi: `scheduled` | `completed` | `cancelled`

## Điểm danh
- Trạng thái: `present` | `absent` | `late` | `excused`
- Chỉ buổi `completed` mới xét tính phí
- Mặc định: `present` và `late` được tính phí; `excused` không (có thể bật trong `app_settings`)

## Học phí
- Mỗi lớp có `ClassFee.pricePerSession`
- `FeeOverride` ghi đè theo lớp hoặc toàn cục (classId = null)
- Ưu tiên: override theo lớp > override global > học phí lớp

## Ghi chú phụ huynh
- Template có sẵn, format ngắn gọn cho Zalo
- Không gửi tự động ở MVP — giáo viên copy & paste
