import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { StudentForm } from "@/components/students/student-form";
import { createStudent } from "@/lib/actions/students";
import { isDbConfigured } from "@/lib/db";

export default function NewStudentPage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Thêm học viên" />
        <DbNotice />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Thêm học viên" description="Tạo hồ sơ học viên mới" />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Thông tin học viên</CardTitle>
        </CardHeader>
        <CardContent>
          <StudentForm action={createStudent} submitLabel="Tạo học viên" />
        </CardContent>
      </Card>
    </div>
  );
}
