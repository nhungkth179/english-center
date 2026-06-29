"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type FeeSettingsFormProps = {
  excusedCountsAsBillable: boolean;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
};

export function FeeSettingsForm({
  excusedCountsAsBillable,
  action,
}: FeeSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">{state.success}</p> : null}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="excusedCountsAsBillable"
          defaultChecked={excusedCountsAsBillable}
        />
        Vắng có phép vẫn tính học phí
      </label>
      <div>
        <Label className="sr-only">Lưu cài đặt</Label>
        <Button type="submit" variant="outline" size="sm" disabled={pending}>
          {pending ? "Đang lưu..." : "Lưu cài đặt"}
        </Button>
      </div>
    </form>
  );
}
