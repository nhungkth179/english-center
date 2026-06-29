export const STUDENT_STATUS_LABELS = {
  active: "Đang học",
  paused: "Tạm nghỉ",
  completed: "Hoàn thành",
} as const;

export const CLASS_TYPE_LABELS = {
  group: "Nhóm",
  one_on_one: "1-1",
  makeup: "Học bù",
} as const;

export const COURSE_STATUS_LABELS = {
  active: "Đang dùng",
  archived: "Lưu trữ",
} as const;

export const ENROLLMENT_STATUS_LABELS = {
  active: "Đang học",
  paused: "Tạm nghỉ",
  completed: "Hoàn thành",
} as const;

export const SESSION_STATUS_LABELS = {
  scheduled: "Đã lên lịch",
  completed: "Đã học",
  cancelled: "Đã hủy",
} as const;

export const ATTENDANCE_STATUS_LABELS = {
  present: "Có mặt",
  absent: "Vắng",
  late: "Muộn",
  excused: "Vắng có phép",
} as const;

export const PARENT_NOTE_TEMPLATE_LABELS = {
  attendance_monthly: "Tóm tắt điểm danh tháng",
  progress_update: "Cập nhật tiến độ",
  general_reminder: "Nhắc học / ôn tập",
} as const;

export type StudentStatus = keyof typeof STUDENT_STATUS_LABELS;
export type ClassType = keyof typeof CLASS_TYPE_LABELS;
export type CourseStatus = keyof typeof COURSE_STATUS_LABELS;
export type EnrollmentStatus = keyof typeof ENROLLMENT_STATUS_LABELS;
export type SessionStatus = keyof typeof SESSION_STATUS_LABELS;
export type AttendanceStatus = keyof typeof ATTENDANCE_STATUS_LABELS;
export type ParentNoteTemplate = keyof typeof PARENT_NOTE_TEMPLATE_LABELS;
