"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { toDateTimeLocalValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PaymentFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
};

export function PaymentForm({ action }: PaymentFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">{state.success}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">Số tiền (VND) *</Label>
          <Input id="amount" name="amount" type="number" min={1} step={1000} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="paidAt">Ngày thanh toán *</Label>
          <Input
            id="paidAt"
            name="paidAt"
            type="datetime-local"
            defaultValue={toDateTimeLocalValue(new Date())}
            required
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="method">Phương thức</Label>
          <Input id="method" name="method" placeholder="Tiền mặt, chuyển khoản..." />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="note">Ghi chú</Label>
          <Textarea id="note" name="note" placeholder="Ghi chú thêm..." />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : "Ghi nhận thanh toán"}
      </Button>
    </form>
  );
}
