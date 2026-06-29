import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { SessionForm } from "@/components/sessions/session-form";
import { deleteSession, updateSession } from "@/lib/actions/sessions";
import { formatDateTime } from "@/lib/format";
import { isDbConfigured } from "@/lib/db";
import { getSessionById, listClasses } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import {
  SESSION_STATUS_LABELS,
} from "@/lib/constants";
import { StatusBadge } from "@/components/shared/status-badge";

type SessionDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SessionDetailPage({ params }: SessionDetailPageProps) {
  const { id } = await params;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Chi tiết buổi học" />
        <DbNotice />
      </div>
    );
  }

  const row = await getSessionById(id);
  if (!row) notFound();

  const classRows = await listClasses();
  const classes = classRows.map(({ class: classRow }) => ({
    id: classRow.id,
    name: classRow.name,
  }));

  const updateAction = updateSession.bind(null, id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={row.class.name}
        description={formatDateTime(row.session.startAt)}
        actionHref="/sessions"
        actionLabel="← Lịch học"
      />

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle className="text-base">Trạng thái hiện tại</CardTitle>
        </CardHeader>
        <CardContent>
          <StatusBadge
            status={row.session.status}
            label={SESSION_STATUS_LABELS[row.session.status]}
          />
          <div className="mt-4">
            <Link href={`/attendance/${id}`}>
              <Button variant="outline" size="sm">
                Điểm danh buổi này
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Chỉnh sửa buổi học</CardTitle>
        </CardHeader>
        <CardContent>
          <SessionForm
            action={updateAction}
            classes={classes}
            defaultValues={{
              classId: row.session.classId,
              startAt: row.session.startAt,
              endAt: row.session.endAt,
              sessionType: row.session.sessionType,
              status: row.session.status,
              notes: row.session.notes,
            }}
            submitLabel="Lưu thay đổi"
          />
        </CardContent>
      </Card>

      <form action={deleteSession.bind(null, id)}>
        <Button type="submit" variant="destructive">
          Xóa buổi học
        </Button>
      </form>
    </div>
  );
}
