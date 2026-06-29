import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listCourses } from "@/lib/queries/courses";
import { COURSE_STATUS_LABELS } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DbNotice } from "@/components/shared/db-notice";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CoursesPage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader
          title="Khóa học"
          description="Quản lý chương trình học"
          actionHref="/courses/new"
          actionLabel="Tạo khóa"
        />
        <DbNotice />
      </div>
    );
  }

  const rows = await listCourses();

  return (
    <div>
      <PageHeader
        title="Khóa học"
        description={`${rows.length} khóa`}
        actionHref="/courses/new"
        actionLabel="Tạo khóa"
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên khóa</TableHead>
              <TableHead>Cấp độ</TableHead>
              <TableHead>Mã</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Số lớp</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Chưa có khóa học nào
                </TableCell>
              </TableRow>
            ) : (
              rows.map(({ course, classCount }) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.name}</TableCell>
                  <TableCell>{course.level || "—"}</TableCell>
                  <TableCell>{course.code || "—"}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={course.status}
                      label={COURSE_STATUS_LABELS[course.status]}
                    />
                  </TableCell>
                  <TableCell>{classCount}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/courses/${course.id}`}>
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
      </div>
    </div>
  );
}
