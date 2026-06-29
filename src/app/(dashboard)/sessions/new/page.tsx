import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { SessionForm } from "@/components/sessions/session-form";
import { createSession } from "@/lib/actions/sessions";
import { isDbConfigured } from "@/lib/db";
import { listClasses } from "@/lib/queries";

type NewSessionPageProps = {
  searchParams: Promise<{ classId?: string }>;
};

export default async function NewSessionPage({ searchParams }: NewSessionPageProps) {
  const { classId } = await searchParams;

  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Tạo buổi học" />
        <DbNotice />
      </div>
    );
  }

  const classRows = await listClasses();
  const classes = classRows.map(({ class: classRow }) => ({
    id: classRow.id,
    name: classRow.name,
  }));

  return (
    <div>
      <PageHeader
        title="Tạo buổi học"
        description="Tạo một buổi hoặc chuỗi buổi lặp hàng tuần"
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Thông tin buổi học</CardTitle>
        </CardHeader>
        <CardContent>
          {classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tạo lớp học trước khi thêm buổi học.
            </p>
          ) : (
            <SessionForm
              action={createSession}
              classes={classes}
              defaultValues={{ classId }}
              submitLabel="Tạo buổi học"
              showRepeat
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
