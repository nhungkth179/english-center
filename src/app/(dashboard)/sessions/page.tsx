import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listSessionsInRange } from "@/lib/queries";
import {
  CLASS_TYPE_LABELS,
  SESSION_STATUS_LABELS,
} from "@/lib/constants";
import {
  addDays,
  formatDate,
  formatTime,
  startOfWeek,
  toWeekParam,
} from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DbNotice } from "@/components/shared/db-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

type SessionsPageProps = {
  searchParams: Promise<{ week?: string }>;
};

export default async function SessionsPage({ searchParams }: SessionsPageProps) {
  const { week } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader
          title="Lịch học"
          description="Xem và quản lý buổi học"
          actionHref="/sessions/new"
          actionLabel="Tạo buổi học"
        />
        <DbNotice />
      </div>
    );
  }

  const weekStart = week ? startOfWeek(new Date(week)) : startOfWeek(new Date());
  const weekEnd = addDays(weekStart, 7);
  const prevWeek = toWeekParam(addDays(weekStart, -7));
  const nextWeek = toWeekParam(addDays(weekStart, 7));
  const currentWeek = toWeekParam(weekStart);

  const sessions = await listSessionsInRange(weekStart, weekEnd);
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  const sessionsByDay = days.map((day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = addDays(dayStart, 1);
    return {
      day,
      items: sessions.filter(
        ({ session }) =>
          new Date(session.startAt) >= dayStart &&
          new Date(session.startAt) < dayEnd,
      ),
    };
  });

  return (
    <div>
      <PageHeader
        title="Lịch học"
        description={`Tuần ${formatDate(weekStart)} – ${formatDate(addDays(weekStart, 6))}`}
        actionHref="/sessions/new"
        actionLabel="Tạo buổi học"
      />

      <div className="mb-4 flex items-center gap-2">
        <Link href={`/sessions?week=${prevWeek}`}>
          <Button variant="outline" size="sm">← Tuần trước</Button>
        </Link>
        <Link href={`/sessions?week=${currentWeek}`}>
          <Button variant="outline" size="sm">Tuần này</Button>
        </Link>
        <Link href={`/sessions?week=${nextWeek}`}>
          <Button variant="outline" size="sm">Tuần sau →</Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        {sessionsByDay.map(({ day, items }, index) => (
          <Card key={day.toISOString()} className="min-h-48">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                {WEEKDAY_LABELS[index]} · {formatDate(day)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {items.length === 0 ? (
                <p className="text-xs text-muted-foreground">Không có buổi</p>
              ) : (
                items.map(({ session, class: classRow }) => (
                  <Link
                    key={session.id}
                    href={`/sessions/${session.id}`}
                    className="block rounded-md border p-2 text-xs hover:bg-muted/50"
                  >
                    <p className="font-medium">{classRow.name}</p>
                    <p className="text-muted-foreground">
                      {formatTime(session.startAt)} – {formatTime(session.endAt)}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <StatusBadge
                        status={session.status}
                        label={SESSION_STATUS_LABELS[session.status]}
                      />
                      <StatusBadge
                        status={session.sessionType}
                        label={CLASS_TYPE_LABELS[session.sessionType]}
                      />
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
