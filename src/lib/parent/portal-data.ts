import {
  ATTENDANCE_STATUS_LABELS,
  STUDENT_STATUS_LABELS,
} from "@/lib/constants";
import {
  calculateStudentMonthlyFee,
  getStudentFeeBalance,
} from "@/lib/fees/queries";
import { getStudentMonthlyAttendance, getStudentParentNotes } from "@/lib/queries";
import { getStudentEnrollments } from "@/lib/queries";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { students } from "@/lib/db/schema";

export async function buildParentPortalData(student: typeof students.$inferSelect) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const [attendance, monthlyFee, balance, parentNotes, enrollments] =
    await Promise.all([
      getStudentMonthlyAttendance(student.id, year, month),
      calculateStudentMonthlyFee(student.id, year, month),
      getStudentFeeBalance(student.id),
      getStudentParentNotes(student.id),
      getStudentEnrollments(student.id),
    ]);

  return {
    student: {
      fullName: student.fullName,
      status: STUDENT_STATUS_LABELS[student.status],
    },
    month,
    year,
    attendance: {
      rate: attendance.attendanceRate,
      present: attendance.presentCount,
      late: attendance.lateCount,
      absent: attendance.absentCount,
      excused: attendance.excusedCount,
      total: attendance.totalSessions,
      records: attendance.records.map(({ attendance: row, session, class: classRow }) => ({
        date: formatDateTime(session.startAt),
        className: classRow.name,
        status: ATTENDANCE_STATUS_LABELS[row.status],
      })),
    },
    fees: {
      monthlyTotal: monthlyFee.total,
      monthlyLines: monthlyFee.lines.map((line) => ({
        className: line.className,
        sessions: line.sessionCount,
        amount: formatCurrency(line.amount),
      })),
      paidTotal: formatCurrency(balance.paidTotal),
      balance: formatCurrency(balance.balance),
      balanceValue: balance.balance,
    },
    classes: enrollments.map(({ class: classRow, enrollment }) => ({
      name: classRow.name,
      status: enrollment.status,
    })),
    parentNotes: parentNotes.slice(0, 5).map((note) => ({
      createdAt: formatDateTime(note.createdAt),
      content: note.content,
    })),
  };
}
