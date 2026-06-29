import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { DbNotice } from "@/components/shared/db-notice";
import { CourseForm } from "@/components/courses/course-form";
import { createCourse } from "@/lib/actions/courses";
import { isDbConfigured } from "@/lib/db";

export default function NewCoursePage() {
  if (!isDbConfigured()) {
    return (
      <div>
        <PageHeader title="Tạo khóa học" />
        <DbNotice />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Tạo khóa học"
        description="Thiết lập chương trình / nội dung khóa"
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Thông tin khóa</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseForm action={createCourse} submitLabel="Tạo khóa" />
        </CardContent>
      </Card>
    </div>
  );
}
