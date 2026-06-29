import { and, asc, eq, sql } from "drizzle-orm";
import {
  ATTENDANCE_STATUS_LABELS,
  ENROLLMENT_STATUS_LABELS,
  STUDENT_STATUS_LABELS,
} from "@/lib/constants";
import { getMonthRange } from "@/lib/fees/calculations";
import { listStudentsFeeOverview } from "@/lib/fees/queries";
import { getDb } from "@/lib/db";
import {
  attendances,
  classFees,
  classes,
  courses,
  enrollments,
  sessions,
  students,
} from "@/lib/db/schema";
import { formatDate, formatDateTime } from "@/lib/format";
import { listStudents } from "@/lib/queries";

export type SheetDataset = {
  students: string[][];
  classRoster: string[][];
  attendanceMonthly: string[][];
  feeSummary: string[][];
};

export async function gatherSheetData(): Promise<SheetDataset> {
  const db = getDb();
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const { start, end } = getMonthRange(year, month);

  const [studentRows, rosterRows, attendanceRows, feeOverview] =
    await Promise.all([
      listStudents(),
      db
        .select({
          className: classes.name,
          courseName: courses.name,
          courseLevel: courses.level,
          studentName: students.fullName,
          enrollmentStatus: enrollments.status,
          pricePerSession: classFees.pricePerSession,
        })
        .from(enrollments)
        .innerJoin(students, eq(enrollments.studentId, students.id))
        .innerJoin(classes, eq(enrollments.classId, classes.id))
        .leftJoin(courses, eq(classes.courseId, courses.id))
        .leftJoin(classFees, eq(classFees.classId, classes.id))
        .orderBy(asc(classes.name), asc(students.fullName)),
      db
        .select({
          studentName: students.fullName,
          sessionDate: sessions.startAt,
          className: classes.name,
          attendanceStatus: attendances.status,
          sessionStatus: sessions.status,
        })
        .from(attendances)
        .innerJoin(students, eq(attendances.studentId, students.id))
        .innerJoin(sessions, eq(attendances.sessionId, sessions.id))
        .innerJoin(classes, eq(sessions.classId, classes.id))
        .where(
          and(
            sql`${sessions.startAt} >= ${start}`,
            sql`${sessions.startAt} < ${end}`,
          ),
        )
        .orderBy(asc(sessions.startAt), asc(students.fullName)),
      listStudentsFeeOverview(year, month),
    ]);

  return {
    students: [
      ["Họ tên", "SĐT", "Liên hệ PH", "Trạng thái", "Ngày ghi danh"],
      ...studentRows.map((student) => [
        student.fullName,
        student.phone ?? "",
        student.parentContact ?? "",
        STUDENT_STATUS_LABELS[student.status],
        formatDate(student.enrolledAt),
      ]),
    ],
    classRoster: [
      ["Lớp", "Khóa học", "Cấp độ khóa", "Học viên", "Trạng thái", "Học phí/buổi (VND)"],
      ...rosterRows.map((row) => [
        row.className,
        row.courseName ?? "",
        row.courseLevel ?? "",
        row.studentName,
        ENROLLMENT_STATUS_LABELS[row.enrollmentStatus],
        row.pricePerSession ?? "",
      ]),
    ],
    attendanceMonthly: [
      [
        "Tháng",
        "Ngày học",
        "Học viên",
        "Lớp",
        "Điểm danh",
        "Trạng thái buổi",
      ],
      ...attendanceRows.map((row) => [
        `${month}/${year}`,
        formatDateTime(row.sessionDate),
        row.studentName,
        row.className,
        ATTENDANCE_STATUS_LABELS[row.attendanceStatus],
        row.sessionStatus,
      ]),
    ],
    feeSummary: [
      [
        "Tháng",
        "Học viên",
        "Buổi tính phí",
        "Học phí tháng (VND)",
        "Đã thu tích lũy (VND)",
        "Công nợ (VND)",
      ],
      ...feeOverview.map((row) => [
        `${month}/${year}`,
        row.student.fullName,
        String(row.monthlySessions),
        String(row.monthlyFee),
        String(row.paidTotal),
        String(row.balance),
      ]),
    ],
  };
}
