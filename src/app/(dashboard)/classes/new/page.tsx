import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { ClassForm } from "@/components/classes/class-form";
import { createClass } from "@/lib/actions/classes";
import { isDbConfigured } from "@/lib/db";
import { listActiveCourses } from "@/lib/queries/courses";

export default async function NewClassPage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Tạo lớp học" />
        <DbNotice />
      </div>
    );
  }

  const courseOptions = await listActiveCourses();

  return (
    <div>
      <PageHeader title="Tạo lớp học" description="Thiết lập lớp và học phí chuẩn/buổi" />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Thông tin lớp</CardTitle>
        </CardHeader>
        <CardContent>
          <ClassForm
            action={createClass}
            submitLabel="Tạo lớp"
            courses={courseOptions}
          />
        </CardContent>
      </Card>
    </div>
  );
}
