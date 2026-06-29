# Thuật ngữ nghiệp vụ

| Thuật ngữ | Định nghĩa |
|-----------|------------|
| **Học viên** | Người học, có thể tham gia nhiều lớp |
| **Khóa học** | Chương trình / catalog: tên, cấp độ, mô tả; nhiều lớp có thể dùng chung một khóa |
| **Lớp** | Nhóm học vận hành: tên ca/nhóm, học phí/buổi, có thể gắn khóa học |
| **Enrollment** | Quan hệ học viên ↔ lớp (đang học / tạm nghỉ / hoàn thành) |
| **Buổi học (Session)** | Một buổi cụ thể có ngày giờ; loại buổi: nhóm, 1-1 hoặc học bù |
| **Điểm danh** | Trạng thái tham gia buổi học: có mặt, vắng, muộn, vắng có phép |
| **Buổi tính phí** | Buổi `completed` mà học viên `present` hoặc `late` (mặc định) |
| **Học phí chuẩn** | `ClassFee.pricePerSession` của lớp |
| **Học phí custom** | `FeeOverride` ghi đè cho học viên đặc biệt |
| **Công nợ** | Học phí tích lũy − số tiền đã thanh toán |
