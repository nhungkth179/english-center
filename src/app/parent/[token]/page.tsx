import { notFound } from "next/navigation";
import { getValidParentToken } from "@/lib/parent/queries";
import { buildParentPortalData } from "@/lib/parent/portal-data";
import { isDbConfigured } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ParentPortalPageProps = {
  params: Promise<{ token: string }>;
};

export const dynamic = "force-dynamic";

export default async function ParentPortalPage({ params }: ParentPortalPageProps) {
  const { token } = await params;

  if (!isDbConfigured()) {
    return (
      <div className="mx-auto max-w-lg p-6 text-center text-sm text-muted-foreground">
        Hệ thống chưa sẵn sàng.
      </div>
    );
  }

  const access = await getValidParentToken(token);
  if (!access) notFound();

  const data = await buildParentPortalData(access.student);

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-lg space-y-4 p-4 pb-8">
        <header className="rounded-lg border bg-background p-4">
          <p className="text-xs text-muted-foreground">English Center</p>
          <h1 className="text-xl font-semibold">{data.student.fullName}</h1>
          <p className="text-sm text-muted-foreground">
            Báo cáo tháng {data.month}/{data.year}
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Chuyên cần</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-2xl font-bold">{data.attendance.rate}%</p>
            <p className="text-muted-foreground">
              Có mặt {data.attendance.present + data.attendance.late}/{data.attendance.total} buổi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Học phí tháng {data.month}/{data.year}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-xl font-semibold">{data.fees.monthlyTotal.toLocaleString("vi-VN")}đ</p>
            {data.fees.monthlyLines.map((line) => (
              <p key={line.className} className="text-muted-foreground">
                {line.className}: {line.sessions} buổi · {line.amount}
              </p>
            ))}
            <p className="pt-2 font-medium">
              Công nợ: {data.fees.balance}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ghi chú gần đây</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {data.parentNotes.length === 0 ? (
              <p className="text-muted-foreground">Chưa có ghi chú mới</p>
            ) : (
              data.parentNotes.map((note, index) => (
                <div key={`${note.createdAt}-${index}`} className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground">{note.createdAt}</p>
                  <p className="mt-1 whitespace-pre-wrap">{note.content}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Trang chỉ xem — liên hệ giáo viên nếu cần hỗ trợ.
        </p>
      </div>
    </div>
  );
}
