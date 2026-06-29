"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { STUDENT_STATUS_LABELS, type StudentStatus } from "@/lib/constants";
import { toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type StudentFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaultValues?: {
    fullName?: string;
    phone?: string | null;
    parentContact?: string | null;
    notes?: string | null;
    status?: StudentStatus;
    enrolledAt?: string | null;
  };
  submitLabel: string;
};

export function StudentForm({ action, defaultValues, submitLabel }: StudentFormProps) {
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
          <Label htmlFor="fullName">Họ tên *</Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={defaultValues?.fullName}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Số điện thoại</Label>
          <Input id="phone" name="phone" defaultValue={defaultValues?.phone ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="parentContact">Liên hệ phụ huynh</Label>
          <Input
            id="parentContact"
            name="parentContact"
            defaultValue={defaultValues?.parentContact ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Trạng thái</Label>
          <NativeSelect
            id="status"
            name="status"
            defaultValue={defaultValues?.status ?? "active"}
          >
            {Object.entries(STUDENT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="enrolledAt">Ngày ghi danh</Label>
          <Input
            id="enrolledAt"
            name="enrolledAt"
            type="date"
            defaultValue={toDateInputValue(
              defaultValues?.enrolledAt ?? new Date(),
            )}
            required
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="notes">Ghi chú</Label>
          <Textarea id="notes" name="notes" defaultValue={defaultValues?.notes ?? ""} />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : submitLabel}
      </Button>
    </form>
  );
}
