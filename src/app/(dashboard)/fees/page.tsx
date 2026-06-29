import Link from "next/link";
import { isDbConfigured } from "@/lib/db";
import { updateFeeSettings } from "@/lib/actions/fees";
import {
  getAppSettings,
  listStudentsFeeOverview,
} from "@/lib/fees/queries";
import { formatCurrency } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { FeeSettingsForm } from "@/components/fees/fee-settings-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FeesPageProps = {
  searchParams: Promise<{ month?: string; year?: string; debt?: string }>;
};

export default async function FeesPage({ searchParams }: FeesPageProps) {
  const { month: monthParam, year: yearParam, debt } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Học phí" description="Tính học phí và theo dõi công nợ" />
        <DbNotice />
      </div>
    );
  }

  const now = new Date();
  const month = monthParam ? Number(monthParam) : now.getMonth() + 1;
  const year = yearParam ? Number(yearParam) : now.getFullYear();

  const [settings, overview] = await Promise.all([
    getAppSettings(),
    listStudentsFeeOverview(year, month),
  ]);

  const rows = debt === "1" ? overview.filter((row) => row.balance > 0) : overview;
  const totalMonthly = rows.reduce((sum, row) => sum + row.monthlyFee, 0);
  const totalDebt = rows.reduce((sum, row) => sum + Math.max(row.balance, 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Học phí"
        description={`Báo cáo tháng ${month}/${year}`}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Học phí tháng (đang lọc)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalMonthly)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng công nợ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
              {formatCurrency(totalDebt)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Học viên đang học
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{overview.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cài đặt tính phí</CardTitle>
        </CardHeader>
        <CardContent>
          <FeeSettingsForm
            excusedCountsAsBillable={settings.excusedCountsAsBillable === 1}
            action={updateFeeSettings}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-4">
          <CardTitle className="text-base">Báo cáo theo học viên</CardTitle>
          <form className="flex flex-wrap items-end gap-4" method="get">
            <div className="space-y-2">
              <Label htmlFor="month">Tháng</Label>
              <Input id="month" name="month" type="number" min={1} max={12} defaultValue={month} className="w-24" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Năm</Label>
              <Input id="year" name="year" type="number" min={2020} max={2100} defaultValue={year} className="w-28" />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" name="debt" value="1" defaultChecked={debt === "1"} />
              Chỉ hiện còn nợ
            </label>
            <Button type="submit" variant="outline">Lọc</Button>
          </form>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Học viên</TableHead>
                <TableHead>Buổi tính phí (tháng)</TableHead>
                <TableHead>Học phí tháng</TableHead>
                <TableHead>Đã thu (tích lũy)</TableHead>
                <TableHead>Công nợ</TableHead>
                <TableHead className="text-right">Chi tiết</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    Không có dữ liệu học phí
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.student.id}>
                    <TableCell className="font-medium">{row.student.fullName}</TableCell>
                    <TableCell>{row.monthlySessions}</TableCell>
                    <TableCell>{formatCurrency(row.monthlyFee)}</TableCell>
                    <TableCell>{formatCurrency(row.paidTotal)}</TableCell>
                    <TableCell
                      className={
                        row.balance > 0
                          ? "font-medium text-amber-700 dark:text-amber-300"
                          : ""
                      }
                    >
                      {formatCurrency(row.balance)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/fees/students/${row.student.id}?month=${month}&year=${year}`}>
                        <Button variant="ghost" size="sm">Xem</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
