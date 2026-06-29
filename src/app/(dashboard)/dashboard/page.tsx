import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { listStudentsWithDebt } from "@/lib/fees/queries";
import { getDashboardStats, listSessionsInRange } from "@/lib/queries";
import { formatCurrency, formatDateTime, formatTime, startOfWeek, addDays } from "@/lib/format";
import { SESSION_STATUS_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbNotice } from "@/components/shared/db-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  if (!isDbConfigured()) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Tổng quan</h1>
          <p className="text-muted-foreground">Kết nối database để xem số liệu.</p>
        </div>
        <DbNotice />
      </div>
    );
  }

  const stats = await getDashboardStats();
  const debtors = await listStudentsWithDebt();
  const totalDebt = debtors.reduce((sum, row) => sum + row.balance, 0);
  const weekStart = startOfWeek(new Date());
  const upcomingSessions = await listSessionsInRange(
    new Date(),
    addDays(weekStart, 14),
  );

  const nextSessions = upcomingSessions
    .filter(({ session }) => new Date(session.startAt) >= new Date())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tổng quan</h1>
        <p className="text-muted-foreground">Chào mừng trở lại.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Học viên đang học
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.activeStudents}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Buổi học hôm nay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.todaySessions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng số lớp
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.activeClasses}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Công nợ
            </CardTitle>
            <Link href="/fees?debt=1">
              <Button variant="ghost" size="sm" className="h-auto px-0 text-xs">
                Chi tiết
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-amber-700 dark:text-amber-300">
              {formatCurrency(totalDebt)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debtors.length} học viên còn nợ
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Buổi học sắp tới</CardTitle>
          <Link href="/sessions">
            <Button variant="outline" size="sm">Xem lịch</Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {nextSessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Không có buổi học sắp tới</p>
          ) : (
            nextSessions.map(({ session, class: classRow }) => (
              <Link
                key={session.id}
                href={`/sessions/${session.id}`}
                className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
              >
                <div>
                  <p className="font-medium">{classRow.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(session.startAt)} · {formatTime(session.startAt)}–{formatTime(session.endAt)}
                  </p>
                </div>
                <StatusBadge
                  status={session.status}
                  label={SESSION_STATUS_LABELS[session.status]}
                />
              </Link>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href="/students/new">
          <Button>Thêm học viên</Button>
        </Link>
        <Link href="/classes/new">
          <Button variant="outline">Tạo lớp</Button>
        </Link>
        <Link href="/sessions/new">
          <Button variant="outline">Tạo buổi học</Button>
        </Link>
        <Link href="/fees">
          <Button variant="outline">Học phí & công nợ</Button>
        </Link>
      </div>
    </div>
  );
}
