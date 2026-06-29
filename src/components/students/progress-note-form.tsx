"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ProgressNoteFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
};

export function ProgressNoteForm({ action }: ProgressNoteFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-emerald-600">{state.success}</p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="content">Nội dung tiến độ *</Label>
        <Textarea
          id="content"
          name="content"
          placeholder="VD: Em làm tốt phần Speaking, cần luyện thêm Writing task 1..."
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="skills">Kỹ năng (tuỳ chọn)</Label>
          <Input id="skills" name="skills" placeholder="Speaking, Writing..." />
        </div>
        <div className="space-y-2">
          <Label htmlFor="level">Level (tuỳ chọn)</Label>
          <Input id="level" name="level" placeholder="A2, B1, 6.0..." />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : "Ghi tiến độ"}
      </Button>
    </form>
  );
}
