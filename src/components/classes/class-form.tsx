"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type CourseOption = {
  id: string;
  name: string;
  level: string | null;
};

type ClassFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  courses: CourseOption[];
  defaultValues?: {
    name?: string;
    courseId?: string | null;
    description?: string | null;
    pricePerSession?: string | number | null;
  };
  submitLabel: string;
};

export function ClassForm({ action, courses, defaultValues, submitLabel }: ClassFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          {state.success}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Tên lớp *</Label>
          <Input id="name" name="name" defaultValue={defaultValues?.name} required />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="courseId">Khóa học</Label>
          <NativeSelect
            id="courseId"
            name="courseId"
            defaultValue={defaultValues?.courseId ?? ""}
          >
            <option value="">— Chưa gán —</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
                {course.level ? ` (${course.level})` : ""}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pricePerSession">Học phí / buổi (VND) *</Label>
          <Input
            id="pricePerSession"
            name="pricePerSession"
            type="number"
            min={1}
            step={1000}
            defaultValue={defaultValues?.pricePerSession ?? ""}
            required
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Mô tả</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={defaultValues?.description ?? ""}
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : submitLabel}
      </Button>
    </form>
  );
}
