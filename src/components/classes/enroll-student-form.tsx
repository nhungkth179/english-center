"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

type StudentOption = { id: string; fullName: string };

type EnrollStudentFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  students: StudentOption[];
};

export function EnrollStudentForm({ action, students }: EnrollStudentFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      {state.error ? (
        <p className="w-full text-sm text-destructive sm:col-span-3">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="w-full text-sm text-emerald-600">{state.success}</p>
      ) : null}
      <div className="flex-1 space-y-2">
        <Label htmlFor="studentId">Thêm học viên</Label>
        <NativeSelect id="studentId" name="studentId" required defaultValue="">
          <option value="">Chọn học viên</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.fullName}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="w-full space-y-2 sm:w-40">
        <Label htmlFor="status">Trạng thái</Label>
        <NativeSelect id="status" name="status" defaultValue="active">
          {Object.entries(ENROLLMENT_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" disabled={pending || students.length === 0}>
        {pending ? "Đang thêm..." : "Thêm"}
      </Button>
    </form>
  );
}
