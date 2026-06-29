"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { COURSE_STATUS_LABELS, type CourseStatus } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type CourseFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaultValues?: {
    name?: string;
    level?: string | null;
    code?: string | null;
    description?: string | null;
    status?: CourseStatus;
  };
  submitLabel: string;
};

export function CourseForm({ action, defaultValues, submitLabel }: CourseFormProps) {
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
          <Label htmlFor="name">Tên khóa học *</Label>
          <Input id="name" name="name" defaultValue={defaultValues?.name} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="level">Cấp độ</Label>
          <Input id="level" name="level" defaultValue={defaultValues?.level ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="code">Mã khóa</Label>
          <Input id="code" name="code" defaultValue={defaultValues?.code ?? ""} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="status">Trạng thái</Label>
          <NativeSelect
            id="status"
            name="status"
            defaultValue={defaultValues?.status ?? "active"}
          >
            {Object.entries(COURSE_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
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
