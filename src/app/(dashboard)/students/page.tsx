import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listStudents } from "@/lib/queries";
import { STUDENT_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DbNotice } from "@/components/shared/db-notice";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

type StudentsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function StudentsPage({ searchParams }: StudentsPageProps) {
  const { q } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader
          title="Học viên"
          description="Quản lý danh sách học viên"
          actionHref="/students/new"
          actionLabel="Thêm học viên"
        />
        <DbNotice />
      </div>
    );
  }

  const rows = await listStudents(q);

  return (
    <div>
      <PageHeader
        title="Học viên"
        description={`${rows.length} học viên`}
        actionHref="/students/new"
        actionLabel="Thêm học viên"
      />

      <form className="mb-4 max-w-sm" method="get">
        <Input name="q" placeholder="Tìm theo tên, SĐT, phụ huynh..." defaultValue={q} />
      </form>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Họ tên</TableHead>
              <TableHead>SĐT</TableHead>
              <TableHead>Phụ huynh</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Ngày ghi danh</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Chưa có học viên nào
                </TableCell>
              </TableRow>
            ) : (
              rows.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.fullName}</TableCell>
                  <TableCell>{student.phone || "—"}</TableCell>
                  <TableCell>{student.parentContact || "—"}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={student.status}
                      label={STUDENT_STATUS_LABELS[student.status]}
                    />
                  </TableCell>
                  <TableCell>{formatDate(student.enrolledAt)}</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/students/${student.id}`}>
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
