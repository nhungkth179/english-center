import type { ParentNoteTemplate } from "@/lib/constants";

export type ParentNoteContext = {
  studentName: string;
  month: number;
  year: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  totalSessions: number;
  attendanceRate: number;
  latestProgress?: string | null;
  classNames?: string[];
};

export function buildParentNote(
  template: ParentNoteTemplate,
  context: ParentNoteContext,
): string {
  const attended = context.presentCount + context.lateCount;
  const classes =
    context.classNames && context.classNames.length > 0
      ? context.classNames.join(", ")
      : "lớp học";

  switch (template) {
    case "attendance_monthly":
      return [
        `Kính gửi phụ huynh em ${context.studentName},`,
        "",
        `Báo cáo điểm danh tháng ${context.month}/${context.year}:`,
        `- Tổng buổi: ${context.totalSessions}`,
        `- Có mặt: ${context.presentCount} | Muộn: ${context.lateCount} | Vắng: ${context.absentCount} | Vắng CP: ${context.excusedCount}`,
        `- Tỷ lệ chuyên cần: ${context.attendanceRate}% (${attended}/${context.totalSessions})`,
        "",
        "Cảm ơn phụ huynh đã đồng hành cùng em.",
      ].join("\n");

    case "progress_update":
      return [
        `Kính gửi phụ huynh em ${context.studentName},`,
        "",
        `Cập nhật tiến độ tháng ${context.month}/${context.year} tại ${classes}:`,
        context.latestProgress
          ? context.latestProgress
          : "Em đang tiếp tục ôn luyện đều đặn theo lộ trình lớp.",
        "",
        `Chuyên cần tháng này: ${context.attendanceRate}% (${attended}/${context.totalSessions} buổi).`,
        "",
        "Mọi thắc mắc xin liên hệ thầy/cô. Trân trọng!",
      ].join("\n");

    case "general_reminder":
      return [
        `Kính gửi phụ huynh em ${context.studentName},`,
        "",
        "Nhắc em ôn bài và chuẩn bị tài liệu trước buổi học tiếp theo.",
        "Phụ huynh giúp em duy trì thói quen học đều đặn tại nhà.",
        "",
        "Cảm ơn phụ huynh!",
      ].join("\n");

    default:
      return "";
  }
}
