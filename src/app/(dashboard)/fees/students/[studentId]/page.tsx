import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createFeeOverride,
  createPayment,
  deleteFeeOverride,
} from "@/lib/actions/fees";
import { isDbConfigured } from "@/lib/db";
import {
  calculateStudentMonthlyFee,
  getStudentFeeBalance,
  getStudentFeeOverrides,
  getStudentPayments,
} from "@/lib/fees/queries";
import { getStudentById, listClasses } from "@/lib/queries";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { FeeOverrideForm } from "@/components/fees/fee-override-form";
import { PaymentForm } from "@/components/fees/payment-form";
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

type StudentFeesPageProps = {
  params: Promise<{ studentId: string }>;
  searchParams: Promise<{ month?: string; year?: string }>;
};

export default async function StudentFeesPage({
  params,
  searchParams,
}: StudentFeesPageProps) {
  const { studentId } = await params;
  const { month: monthParam, year: yearParam } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Học phí học viên" />
        <DbNotice />
      </div>
    );
  }

  const student = await getStudentById(studentId);
  if (!student) notFound();

  const now = new Date();
  const month = monthParam ? Number(monthParam) : now.getMonth() + 1;
  const year = yearParam ? Number(yearParam) : now.getFullYear();

  const [monthlyFee, balance, overrides, paymentRows, classRows] =
    await Promise.all([
      calculateStudentMonthlyFee(studentId, year, month),
      getStudentFeeBalance(studentId),
      getStudentFeeOverrides(studentId),
      getStudentPayments(studentId),
      listClasses(),
    ]);

  const classes = classRows.map(({ class: classRow }) => ({
    id: classRow.id,
    name: classRow.name,
  }));

  const overrideAction = createFeeOverride.bind(null, studentId);
  const paymentAction = createPayment.bind(null, studentId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Học phí — ${student.fullName}`}
        description={`Chi tiết tháng ${month}/${year}`}
        actionHref="/fees"
        actionLabel="← Báo cáo học phí"
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Học phí tháng {month}/{year}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(monthlyFee.total)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Đã thu (tích lũy)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(balance.paidTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Công nợ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
              {formatCurrency(balance.balance)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Chi tiết tháng {month}/{year}</CardTitle>
          <form className="flex items-end gap-2" method="get">
            <div className="space-y-1">
              <Label htmlFor="month" className="text-xs">Tháng</Label>
              <Input id="month" name="month" type="number" min={1} max={12} defaultValue={month} className="h-8 w-20" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="year" className="text-xs">Năm</Label>
              <Input id="year" name="year" type="number" defaultValue={year} className="h-8 w-24" />
            </div>
            <Button type="submit" variant="outline" size="sm">Xem</Button>
          </form>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lớp</TableHead>
                <TableHead>Số buổi</TableHead>
                <TableHead>Đơn giá TB</TableHead>
                <TableHead>Thành tiền</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyFee.lines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Chưa có buổi tính phí trong tháng này
                  </TableCell>
                </TableRow>
              ) : (
                monthlyFee.lines.map((line) => (
                  <TableRow key={line.classId}>
                    <TableCell>{line.className}</TableCell>
                    <TableCell>{line.sessionCount}</TableCell>
                    <TableCell>{formatCurrency(line.unitPrice)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(line.amount)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Học phí custom</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FeeOverrideForm action={overrideAction} classes={classes} />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Phạm vi</TableHead>
                  <TableHead>Giá/buổi</TableHead>
                  <TableHead>Hiệu lực</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {overrides.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      Chưa có học phí custom
                    </TableCell>
                  </TableRow>
                ) : (
                  overrides.map(({ override, class: classRow }) => (
                    <TableRow key={override.id}>
                      <TableCell>{classRow?.name ?? "Tất cả lớp"}</TableCell>
                      <TableCell>{formatCurrency(override.pricePerSession)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(override.validFrom)}
                        {override.validTo ? ` → ${formatDate(override.validTo)}` : " → ∞"}
                        {override.reason ? ` · ${override.reason}` : ""}
                      </TableCell>
                      <TableCell className="text-right">
                        <form action={deleteFeeOverride.bind(null, override.id, studentId)}>
                          <Button type="submit" variant="ghost" size="sm">
                            Xóa
                          </Button>
                        </form>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ghi nhận thanh toán</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <PaymentForm action={paymentAction} />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ngày</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground">
                      Chưa có thanh toán
                    </TableCell>
                  </TableRow>
                ) : (
                  paymentRows.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{formatDateTime(payment.paidAt)}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {[payment.method, payment.note].filter(Boolean).join(" · ") || "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Link href={`/students/${studentId}`}>
        <Button variant="outline">Xem hồ sơ học viên</Button>
      </Link>
    </div>
  );
}
