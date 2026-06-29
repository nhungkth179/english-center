"use client";

import { useActionState } from "react";
import { syncSheetsNow } from "@/lib/actions/sheets";
import type { ActionState } from "@/lib/actions/types";
import { Button } from "@/components/ui/button";

type SyncSheetsButtonProps = {
  disabled?: boolean;
};

export function SyncSheetsButton({ disabled }: SyncSheetsButtonProps) {
  const [state, action, pending] = useActionState(syncSheetsNow, {} as ActionState & {
    tabs?: string;
  });

  return (
    <div className="space-y-3">
      <form action={action}>
        <Button type="submit" disabled={disabled || pending}>
          {pending ? "Đang sync..." : "Sync Google Sheets ngay"}
        </Button>
      </form>
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? (
        <div className="text-sm text-emerald-600">
          <p>{state.success}</p>
          {state.tabs ? <p className="mt-1 text-muted-foreground">{state.tabs}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
