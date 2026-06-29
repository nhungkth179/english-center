"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";
import { toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type ClassOption = { id: string; name: string };

type FeeOverrideFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  classes: ClassOption[];
};

export function FeeOverrideForm({ action, classes }: FeeOverrideFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-600">{state.success}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="classId">Áp dụng cho lớp</Label>
          <NativeSelect id="classId" name="classId" defaultValue="">
            <option value="">Tất cả lớp (global)</option>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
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
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="validFrom">Có hiệu lực từ *</Label>
          <Input
            id="validFrom"
            name="validFrom"
            type="date"
            defaultValue={toDateInputValue(new Date())}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="validTo">Đến ngày (tuỳ chọn)</Label>
          <Input id="validTo" name="validTo" type="date" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="reason">Lý do</Label>
          <Textarea id="reason" name="reason" placeholder="VD: Học sinh cũ, anh em..." />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : "Thêm học phí custom"}
      </Button>
    </form>
  );
}
