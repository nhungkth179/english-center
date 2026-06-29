import { isDbConfigured } from "@/lib/db";
import { gatherSheetData } from "@/lib/sheets/gather-data";
import { getSheetsConnectionStatus } from "@/lib/actions/google-sheets";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { GoogleSheetsPanel } from "@/components/reports/google-sheets-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ReportsPageProps = {
  searchParams: Promise<{ connected?: string; error?: string }>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const { connected, error } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Báo cáo" description="Google Sheets & tổng quan dữ liệu" />
        <DbNotice />
      </div>
    );
  }

  const [preview, sheetsStatus] = await Promise.all([
    gatherSheetData(),
    getSheetsConnectionStatus(),
  ]);

  const stats = [
    { label: "Học viên", count: Math.max(preview.students.length - 1, 0) },
    { label: "Xếp lớp", count: Math.max(preview.classRoster.length - 1, 0) },
    {
      label: "Điểm danh tháng này",
      count: Math.max(preview.attendanceMonthly.length - 1, 0),
    },
    { label: "Dòng học phí", count: Math.max(preview.feeSummary.length - 1, 0) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Báo cáo"
        description="Đồng bộ dữ liệu sang Google Sheets để xem pivot, chart, in ấn"
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Google Sheets Sync</CardTitle>
        </CardHeader>
        <CardContent>
          <GoogleSheetsPanel
            oauthConfigured={sheetsStatus.oauthConfigured}
            connected={sheetsStatus.connected}
            googleEmail={sheetsStatus.googleEmail}
            spreadsheetId={sheetsStatus.spreadsheetId}
            ready={sheetsStatus.ready}
            flashConnected={connected === "1"}
            flashError={error ?? null}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Backup database</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Tải file JSON backup toàn bộ dữ liệu. Nên backup định kỳ trước khi thay đổi lớn.
          </p>
          <a href="/api/backup">
            <Button variant="outline" size="sm">
              Tải backup JSON
            </Button>
          </a>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <Card key={item.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{item.count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Các tab được sync</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>Students</strong> — danh sách học viên
          </p>
          <p>
            <strong>Class_Roster</strong> — học viên theo lớp
          </p>
          <p>
            <strong>Attendance_Monthly</strong> — điểm danh tháng hiện tại
          </p>
          <p>
            <strong>Fee_Summary</strong> — học phí & công nợ tháng hiện tại
          </p>
          <p>
            <strong>Sync_Log</strong> — thời điểm sync gần nhất
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
