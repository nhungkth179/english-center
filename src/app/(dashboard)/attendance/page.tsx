import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listUpcomingSessionsForAttendance } from "@/lib/queries";
import { SESSION_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AttendancePage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Điểm danh" description="Điểm danh theo buổi học" />
        <DbNotice />
      </div>
    );
  }

  const sessions = await listUpcomingSessionsForAttendance(14);

  return (
    <div>
      <PageHeader
        title="Điểm danh"
        description="Chọn buổi học trong 14 ngày tới để điểm danh"
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Buổi học</TableHead>
              <TableHead>Lớp</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Đã điểm danh</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Không có buổi học trong 14 ngày tới
                </TableCell>
              </TableRow>
            ) : (
              sessions.map(({ session, class: classRow, attendanceCount }) => (
                <TableRow key={session.id}>
                  <TableCell>{formatDateTime(session.startAt)}</TableCell>
                  <TableCell className="font-medium">{classRow.name}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={session.status}
                      label={SESSION_STATUS_LABELS[session.status]}
                    />
                  </TableCell>
                  <TableCell>{attendanceCount} bản ghi</TableCell>
                  <TableCell className="text-right">
                    <Link href={`/attendance/${session.id}`}>
                      <Button size="sm">Điểm danh</Button>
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
