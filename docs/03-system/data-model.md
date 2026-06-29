# Data Model

Schema Drizzle: [`src/lib/db/schema.ts`](../../src/lib/db/schema.ts)

Migrations: [`migrations.md`](migrations.md)

## Bảng chính

| Bảng | Mô tả |
|------|--------|
| `students` | Học viên |
| `courses` | Khóa học / chương trình (catalog) |
| `course_materials` | Tài liệu khóa học (chuẩn bị cho tương lai) |
| `classes` | Lớp học (có thể gắn `course_id`) |
| `class_fees` | Học phí chuẩn/buổi của lớp |
| `enrollments` | Học viên ↔ lớp |
| `sessions` | Buổi học cụ thể |
| `attendances` | Điểm danh theo buổi |
| `fee_overrides` | Học phí custom |
| `payments` | Thanh toán |
| `progress_notes` | Tiến độ học tập |
| `parent_notes` | Ghi chú gửi phụ huynh |
| `app_settings` | Cấu hình (vd: vắng có phép có tính phí) |
| `parent_access_tokens` | Link xem thông tin phụ huynh |
| `google_sheets_connections` | OAuth token + spreadsheet ID cho Sheets sync |

## Index quan trọng
- `enrollments(student_id, class_id)` — unique
- `attendances(session_id, student_id)` — unique
- `courses(code)` — unique (nullable)

## Quan hệ
- Course 1—N Class, 1—N CourseMaterial
- Student 1—N Enrollment, Attendance, Payment
- Class 1—N Session, Enrollment (optional N—1 Course)
- Session 1—N Attendance (`session_type`: group / one_on_one / makeup)
