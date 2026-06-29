import Link from "next/link";
import { notFound } from "next/navigation";
import { saveSessionAttendance } from "@/lib/actions/attendance";
import { SESSION_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { isDbConfigured } from "@/lib/db";
import { getSessionAttendanceGrid } from "@/lib/queries";
import { AttendanceGrid } from "@/components/attendance/attendance-grid";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AttendanceStatus } from "@/lib/constants";

type AttendanceSessionPageProps = {
  params: Promise<{ sessionId: string }>;
};

export default async function AttendanceSessionPage({
  params,
}: AttendanceSessionPageProps) {
  const { sessionId } = await params;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Điểm danh buổi học" />
        <DbNotice />
      </div>
    );
  }

  const data = await getSessionAttendanceGrid(sessionId);
  if (!data) notFound();

  const saveAction = saveSessionAttendance.bind(null, sessionId);
  const rows = data.rows.map(({ student, attendance }) => ({
    studentId: student.id,
    fullName: student.fullName,
    status: (attendance?.status ?? "absent") as AttendanceStatus,
    note: attendance?.note ?? "",
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Điểm danh — ${data.class.name}`}
        description={formatDateTime(data.session.startAt)}
        actionHref="/attendance"
        actionLabel="← Danh sách buổi"
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Thông tin buổi</CardTitle>
          <StatusBadge
            status={data.session.status}
            label={SESSION_STATUS_LABELS[data.session.status]}
          />
        </CardHeader>
        <CardContent>
          <Link href={`/sessions/${sessionId}`}>
            <Button variant="outline" size="sm">
              Xem / sửa buổi học
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách lớp ({rows.length} học viên)</CardTitle>
        </CardHeader>
        <CardContent>
          <AttendanceGrid
            sessionId={sessionId}
            rows={rows}
            sessionStatus={data.session.status}
            action={saveAction}
          />
        </CardContent>
      </Card>
    </div>
  );
}
