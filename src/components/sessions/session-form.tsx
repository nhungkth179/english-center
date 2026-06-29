"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import {
  CLASS_TYPE_LABELS,
  SESSION_STATUS_LABELS,
  type ClassType,
  type SessionStatus,
} from "@/lib/constants";
import { toDateTimeLocalValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type ClassOption = { id: string; name: string };

type SessionFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  classes: ClassOption[];
  defaultValues?: {
    classId?: string;
    startAt?: Date | string;
    endAt?: Date | string;
    sessionType?: ClassType;
    status?: SessionStatus;
    notes?: string | null;
  };
  submitLabel: string;
  showRepeat?: boolean;
};

export function SessionForm({
  action,
  classes,
  defaultValues,
  submitLabel,
  showRepeat = false,
}: SessionFormProps) {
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
          <Label htmlFor="classId">Lớp *</Label>
          <NativeSelect
            id="classId"
            name="classId"
            defaultValue={defaultValues?.classId}
            required
          >
            <option value="">Chọn lớp</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="startAt">Bắt đầu *</Label>
          <Input
            id="startAt"
            name="startAt"
            type="datetime-local"
            defaultValue={toDateTimeLocalValue(defaultValues?.startAt)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endAt">Kết thúc *</Label>
          <Input
            id="endAt"
            name="endAt"
            type="datetime-local"
            defaultValue={toDateTimeLocalValue(defaultValues?.endAt)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sessionType">Loại buổi</Label>
          <NativeSelect
            id="sessionType"
            name="sessionType"
            defaultValue={defaultValues?.sessionType ?? "group"}
          >
            {Object.entries(CLASS_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Trạng thái</Label>
          <NativeSelect
            id="status"
            name="status"
            defaultValue={defaultValues?.status ?? "scheduled"}
          >
            {Object.entries(SESSION_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </div>
        {showRepeat ? (
          <div className="space-y-2">
            <Label htmlFor="repeatWeeks">Lặp hàng tuần (số tuần)</Label>
            <Input
              id="repeatWeeks"
              name="repeatWeeks"
              type="number"
              min={1}
              max={52}
              defaultValue={1}
            />
          </div>
        ) : null}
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
