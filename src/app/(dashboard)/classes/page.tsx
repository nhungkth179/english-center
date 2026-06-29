import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listClasses } from "@/lib/queries";
import { formatCurrency } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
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

export default async function ClassesPage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader
          title="Lớp học"
          description="Quản lý lớp và học phí"
          actionHref="/classes/new"
          actionLabel="Tạo lớp"
        />
        <DbNotice />
      </div>
    );
  }

  const rows = await listClasses();

  return (
    <div>
      <PageHeader
        title="Lớp học"
        description={`${rows.length} lớp`}
        actionHref="/classes/new"
        actionLabel="Tạo lớp"
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên lớp</TableHead>
              <TableHead>Khóa học</TableHead>
              <TableHead>Cấp độ</TableHead>
              <TableHead>Học phí/buổi</TableHead>
              <TableHead>HV đang học</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Chưa có lớp nào
                </TableCell>
              </TableRow>
            ) : (
              rows.map(({ class: classRow, course, fee, studentCount }) => (
                <TableRow key={classRow.id}>
                  <TableCell className="font-medium">{classRow.name}</TableCell>
                  <TableCell>
                    {course ? (
                      <Link href={`/courses/${course.id}`} className="hover:underline">
                        {course.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>{course?.level || "—"}</TableCell>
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
      </div>
    </div>
  );
}
