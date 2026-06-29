import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { StudentForm } from "@/components/students/student-form";
import { ProgressNoteForm } from "@/components/students/progress-note-form";
import { ParentNoteGenerator } from "@/components/students/parent-note-generator";
import { ParentPortalPanel } from "@/components/students/parent-portal-panel";
import { deleteStudent, updateStudent } from "@/lib/actions/students";
import { createProgressNote } from "@/lib/actions/progress-notes";
import { saveParentNote } from "@/lib/actions/parent-notes";
import {
  ATTENDANCE_STATUS_LABELS,
  ENROLLMENT_STATUS_LABELS,
  STUDENT_STATUS_LABELS,
} from "@/lib/constants";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { isDbConfigured } from "@/lib/db";
import {
  getLatestProgressNote,
  getStudentById,
  getStudentEnrollments,
  getStudentMonthlyAttendance,
  getStudentParentNotes,
  getStudentProgressNotes,
} from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type StudentDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ month?: string; year?: string }>;
};

export default async function StudentDetailPage({
  params,
  searchParams,
}: StudentDetailPageProps) {
  const { id } = await params;
  const { month: monthParam, year: yearParam } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Chi tiết học viên" />
        <DbNotice />
      </div>
    );
  }

  const student = await getStudentById(id);
  if (!student) notFound();

  const now = new Date();
  const month = monthParam ? Number(monthParam) : now.getMonth() + 1;
  const year = yearParam ? Number(yearParam) : now.getFullYear();

  const [
    enrollments,
    monthlyAttendance,
    progressNotes,
    parentNotes,
    latestProgress,
  ] = await Promise.all([
    getStudentEnrollments(id),
    getStudentMonthlyAttendance(id, year, month),
    getStudentProgressNotes(id),
    getStudentParentNotes(id),
    getLatestProgressNote(id),
  ]);

  const updateAction = updateStudent.bind(null, id);
  const progressAction = createProgressNote.bind(null, id);
  const parentNoteAction = saveParentNote.bind(null, id);

  const parentNoteContext = {
    studentName: student.fullName,
    month,
    year,
    presentCount: monthlyAttendance.presentCount,
    lateCount: monthlyAttendance.lateCount,
    absentCount: monthlyAttendance.absentCount,
    excusedCount: monthlyAttendance.excusedCount,
    totalSessions: monthlyAttendance.totalSessions,
    attendanceRate: monthlyAttendance.attendanceRate,
    latestProgress: latestProgress?.content ?? null,
    classNames: enrollments
      .filter((e) => e.enrollment.status === "active")
      .map((e) => e.class.name),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={student.fullName}
        description="Hồ sơ học viên"
        actionHref="/students"
        actionLabel="← Danh sách"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chỉnh sửa thông tin</CardTitle>
          </CardHeader>
          <CardContent>
            <StudentForm
              action={updateAction}
              submitLabel="Lưu thay đổi"
              defaultValues={student}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tóm tắt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Trạng thái</span>
              <StatusBadge
                status={student.status}
                label={STUDENT_STATUS_LABELS[student.status]}
              />
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Ngày ghi danh</span>
              <span>{formatDate(student.enrolledAt)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Số lớp đang học</span>
              <span>
                {enrollments.filter((e) => e.enrollment.status === "active").length}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Chuyên cần tháng {month}/{year}</span>
              <span className="font-medium">
                {monthlyAttendance.attendanceRate}% ({monthlyAttendance.presentCount + monthlyAttendance.lateCount}/{monthlyAttendance.totalSessions})
              </span>
            </div>
            <div className="pt-2">
              <Link href={`/fees/students/${id}?month=${month}&year=${year}`}>
                <Button variant="outline" size="sm">Xem học phí & công nợ</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chuyên cần theo tháng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="flex flex-wrap items-end gap-4" method="get">
            <div className="space-y-2">
              <Label htmlFor="month">Tháng</Label>
              <Input id="month" name="month" type="number" min={1} max={12} defaultValue={month} className="w-24" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Năm</Label>
              <Input id="year" name="year" type="number" min={2020} max={2100} defaultValue={year} className="w-28" />
            </div>
            <Button type="submit" variant="outline">Xem</Button>
          </form>

          <div className="grid gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-lg border p-3">Có mặt: {monthlyAttendance.presentCount}</div>
            <div className="rounded-lg border p-3">Muộn: {monthlyAttendance.lateCount}</div>
            <div className="rounded-lg border p-3">Vắng: {monthlyAttendance.absentCount}</div>
            <div className="rounded-lg border p-3">Vắng CP: {monthlyAttendance.excusedCount}</div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Buổi học</TableHead>
                <TableHead>Lớp</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyAttendance.records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    Chưa có buổi đã học trong tháng này
                  </TableCell>
                </TableRow>
              ) : (
                monthlyAttendance.records.map(({ attendance, session, class: classRow }) => (
                  <TableRow key={attendance.id}>
                    <TableCell>{formatDateTime(session.startAt)}</TableCell>
                    <TableCell>{classRow.name}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={attendance.status}
                        label={ATTENDANCE_STATUS_LABELS[attendance.status]}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tiến độ học tập</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ProgressNoteForm action={progressAction} />
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Lịch sử gần đây</h3>
              {progressNotes.length === 0 ? (
                <p className="text-sm text-muted-foreground">Chưa có ghi chú tiến độ</p>
              ) : (
                progressNotes.map((note) => (
                  <div key={note.id} className="rounded-lg border p-3 text-sm">
                    <p className="text-xs text-muted-foreground">{formatDateTime(note.recordedAt)}</p>
                    <p className="mt-1 whitespace-pre-wrap">{note.content}</p>
                    {note.skills || note.level ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        {[note.skills, note.level].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ghi chú gửi phụ huynh</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ParentNoteGenerator context={parentNoteContext} action={parentNoteAction} />
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Đã lưu gần đây</h3>
              {parentNotes.length === 0 ? (
                <p className="text-sm text-muted-foreground">Chưa có ghi chú đã lưu</p>
              ) : (
                parentNotes.map((note) => (
                  <div key={note.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground">{formatDateTime(note.createdAt)}</p>
                      <CopyButton text={note.content} label="Copy" />
                    </div>
                    <p className="mt-2 whitespace-pre-wrap">{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <ParentPortalPanel studentId={id} />

      <Card>
        <CardHeader>
          <CardTitle>Lớp đang / đã học</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lớp</TableHead>
                <TableHead>Khóa học</TableHead>
                <TableHead>Học phí/buổi</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Chưa xếp lớp
                  </TableCell>
                </TableRow>
              ) : (
                enrollments.map(({ enrollment, class: classRow, course, fee }) => (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <Link href={`/classes/${classRow.id}`} className="font-medium hover:underline">
                        {classRow.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {course ? (
                        <Link href={`/courses/${course.id}`} className="hover:underline">
                          {course.name}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>{formatCurrency(fee?.pricePerSession)}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={enrollment.status}
                        label={ENROLLMENT_STATUS_LABELS[enrollment.status]}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <form action={deleteStudent.bind(null, id)}>
        <Button type="submit" variant="destructive">
          Xóa học viên
        </Button>
      </form>
    </div>
  );
}
