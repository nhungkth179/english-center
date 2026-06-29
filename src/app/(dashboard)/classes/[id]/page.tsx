import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { ClassForm } from "@/components/classes/class-form";
import { EnrollStudentForm } from "@/components/classes/enroll-student-form";
import { EnrollmentStatusForm } from "@/components/classes/enrollment-status-form";
import {
  deleteClass,
  updateClass,
} from "@/lib/actions/classes";
import {
  enrollStudent,
  removeEnrollment,
  updateEnrollmentStatus,
} from "@/lib/actions/enrollments";
import { STUDENT_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { isDbConfigured } from "@/lib/db";
import {
  getClassById,
  getClassEnrollments,
  listActiveStudents,
} from "@/lib/queries";
import { listActiveCourses } from "@/lib/queries/courses";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ClassDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClassDetailPage({ params }: ClassDetailPageProps) {
  const { id } = await params;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Chi tiết lớp" />
        <DbNotice />
      </div>
    );
  }

  const classRow = await getClassById(id);
  if (!classRow) notFound();

  const [enrollments, activeStudents, courseOptions] = await Promise.all([
    getClassEnrollments(id),
    listActiveStudents(),
    listActiveCourses(),
  ]);

  const enrolledIds = new Set(enrollments.map((e) => e.student.id));
  const availableStudents = activeStudents.filter((s) => !enrolledIds.has(s.id));

  const updateAction = updateClass.bind(null, id);
  const enrollAction = enrollStudent.bind(null, id);

  const description = classRow.course
    ? `${classRow.course.name}${classRow.course.level ? ` · ${classRow.course.level}` : ""}`
    : "Chi tiết lớp học";

  return (
    <div className="space-y-6">
      <PageHeader
        title={classRow.class.name}
        description={description}
        actionHref="/classes"
        actionLabel="← Danh sách"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chỉnh sửa lớp</CardTitle>
          </CardHeader>
          <CardContent>
            <ClassForm
              action={updateAction}
              submitLabel="Lưu thay đổi"
              courses={courseOptions}
              defaultValues={{
                name: classRow.class.name,
                courseId: classRow.class.courseId,
                description: classRow.class.description,
                pricePerSession: classRow.fee?.pricePerSession,
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tóm tắt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Khóa học</span>
              {classRow.course ? (
                <Link href={`/courses/${classRow.course.id}`} className="hover:underline">
                  {classRow.course.name}
                </Link>
              ) : (
                <span>—</span>
              )}
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Cấp độ</span>
              <span>{classRow.course?.level || "—"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Học phí/buổi</span>
              <span>{formatCurrency(classRow.fee?.pricePerSession)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Số học viên</span>
              <span>{enrollments.length}</span>
            </div>
            <div>
              <Link href={`/sessions/new?classId=${id}`}>
                <Button variant="outline" size="sm" className="mt-2">
                  Tạo buổi học cho lớp này
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách học viên</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <EnrollStudentForm action={enrollAction} students={availableStudents} />

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Học viên</TableHead>
                <TableHead>Trạng thái HV</TableHead>
                <TableHead>Enrollment</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Chưa có học viên trong lớp
                  </TableCell>
                </TableRow>
              ) : (
                enrollments.map(({ enrollment, student }) => (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <Link href={`/students/${student.id}`} className="font-medium hover:underline">
                        {student.fullName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={student.status}
                        label={STUDENT_STATUS_LABELS[student.status]}
                      />
                    </TableCell>
                    <TableCell>
                      <EnrollmentStatusForm
                        action={updateEnrollmentStatus.bind(
                          null,
                          enrollment.id,
                          id,
                        )}
                        defaultStatus={enrollment.status}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={removeEnrollment.bind(null, enrollment.id, id)}>
                        <Button type="submit" variant="ghost" size="sm">
                          Gỡ
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <form action={deleteClass.bind(null, id)}>
        <Button type="submit" variant="destructive">
          Xóa lớp
        </Button>
      </form>
    </div>
  );
}
