import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { CourseForm } from "@/components/courses/course-form";
import { deleteCourse, updateCourse } from "@/lib/actions/courses";
import { COURSE_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { isDbConfigured } from "@/lib/db";
import { getCourseById, listClassesByCourse } from "@/lib/queries/courses";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type CourseDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function CourseDetailPage({
  params,
  searchParams,
}: CourseDetailPageProps) {
  const { id } = await params;
  const { error } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Chi tiết khóa học" />
        <DbNotice />
      </div>
    );
  }

  const course = await getCourseById(id);
  if (!course) notFound();

  const classRows = await listClassesByCourse(id);
  const updateAction = updateCourse.bind(null, id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={course.name}
        description={course.level || "Chi tiết khóa học"}
        actionHref="/courses"
        actionLabel="← Danh sách"
      />

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chỉnh sửa khóa</CardTitle>
          </CardHeader>
          <CardContent>
            <CourseForm
              action={updateAction}
              submitLabel="Lưu thay đổi"
              defaultValues={course}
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
                status={course.status}
                label={COURSE_STATUS_LABELS[course.status]}
              />
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Mã khóa</span>
              <span>{course.code || "—"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Số lớp</span>
              <span>{classRows.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lớp thuộc khóa</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên lớp</TableHead>
                <TableHead>Học phí/buổi</TableHead>
                <TableHead>HV đang học</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Chưa có lớp nào gắn khóa này
                  </TableCell>
                </TableRow>
              ) : (
                classRows.map(({ class: classRow, fee, studentCount }) => (
                  <TableRow key={classRow.id}>
                    <TableCell className="font-medium">{classRow.name}</TableCell>
                    <TableCell>{formatCurrency(fee?.pricePerSession)}</TableCell>
                    <TableCell>{studentCount}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/classes/${classRow.id}`}>
                        <Button variant="ghost" size="sm">
                          Chi tiết
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tài liệu</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Tính năng quản lý tài liệu khóa học sẽ được bổ sung sau.
          </p>
        </CardContent>
      </Card>

      <form action={deleteCourse.bind(null, id)}>
        <Button type="submit" variant="destructive">
          Xóa khóa
        </Button>
      </form>
    </div>
  );
}
