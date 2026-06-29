"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createGoogleSpreadsheet,
  disconnectGoogleSheets,
  setGoogleSpreadsheet,
} from "@/lib/actions/google-sheets";
import type { ActionState } from "@/lib/actions/types";
import { getSpreadsheetUrlFromId } from "@/lib/sheets/oauth-config";
import { SyncSheetsButton } from "@/components/reports/sync-sheets-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type GoogleSheetsPanelProps = {
  oauthConfigured: boolean;
  connected: boolean;
  googleEmail: string | null;
  spreadsheetId: string | null;
  ready: boolean;
  flashError?: string | null;
  flashConnected?: boolean;
};

const ERROR_MESSAGES: Record<string, string> = {
  google_oauth_not_configured:
    "Chưa cấu hình GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET trên server.",
  invalid_oauth_state: "Phiên OAuth không hợp lệ. Thử liên kết lại.",
  missing_refresh_token:
    "Google không trả refresh token. Hãy thu hồi quyền app trong tài khoản Google rồi liên kết lại.",
  access_denied: "Bạn đã từ chối cấp quyền Google Sheets.",
};

function SpreadsheetForm({ disabled }: { disabled?: boolean }) {
  const [state, action, pending] = useActionState(setGoogleSpreadsheet, {} as ActionState);

  return (
    <form action={action} className="space-y-2">
      <div className="space-y-2">
        <Label htmlFor="spreadsheetUrl">Link hoặc ID Google Spreadsheet</Label>
        <Input
          id="spreadsheetUrl"
          name="spreadsheetUrl"
          placeholder="https://docs.google.com/spreadsheets/d/..."
          disabled={disabled || pending}
        />
      </div>
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? (
        <p className="text-sm text-emerald-600">{state.success}</p>
      ) : null}
      <Button type="submit" variant="outline" size="sm" disabled={disabled || pending}>
        {pending ? "Đang lưu..." : "Lưu spreadsheet"}
      </Button>
    </form>
  );
}

function CreateSpreadsheetButton({ disabled }: { disabled?: boolean }) {
  const [state, action, pending] = useActionState(
    async (_prev: ActionState) => createGoogleSpreadsheet(),
    {} as ActionState,
  );

  return (
    <div className="space-y-2">
      <form action={action}>
        <Button type="submit" variant="outline" size="sm" disabled={disabled || pending}>
          {pending ? "Đang tạo..." : "Tạo spreadsheet mới"}
        </Button>
      </form>
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state.success ? (
        <p className="text-sm text-emerald-600">{state.success}</p>
      ) : null}
    </div>
  );
}

function DisconnectButton() {
  const [state, action, pending] = useActionState(
    async (_prev: ActionState) => disconnectGoogleSheets(),
    {} as ActionState,
  );

  return (
    <div>
      <form action={action}>
        <Button type="submit" variant="ghost" size="sm" disabled={pending}>
          {pending ? "Đang ngắt..." : "Ngắt liên kết Google"}
        </Button>
      </form>
      {state.success ? (
        <p className="text-sm text-muted-foreground">{state.success}</p>
      ) : null}
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
    </div>
  );
}

export function GoogleSheetsPanel({
  oauthConfigured,
  connected,
  googleEmail,
  spreadsheetId,
  ready,
  flashError,
  flashConnected,
}: GoogleSheetsPanelProps) {
  const errorMessage = flashError
    ? (ERROR_MESSAGES[flashError] ?? flashError)
    : null;

  if (!oauthConfigured) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/30">
        <p className="font-medium">Chưa cấu hình Google OAuth trên server</p>
        <p className="mt-2 text-muted-foreground">
          Thêm vào <code>.env.local</code> (xem{" "}
          <code>docs/03-system/sheets-sync.md</code>):
        </p>
        <ul className="mt-2 list-inside list-disc text-muted-foreground">
          <li>GOOGLE_CLIENT_ID</li>
          <li>GOOGLE_CLIENT_SECRET</li>
          <li>CRON_SECRET (cho sync tự động trên Vercel)</li>
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}
      {flashConnected ? (
        <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          Đã liên kết Google thành công. Chọn hoặc tạo spreadsheet bên dưới.
        </p>
      ) : null}

      {!connected ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Liên kết tài khoản Google của bạn để app ghi dữ liệu vào Sheets (không
            cần Service Account).
          </p>
          <Link href="/api/google/sheets/connect">
            <Button>Liên kết Google Sheets</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm">
            Đã liên kết:{" "}
            <span className="font-medium">{googleEmail ?? "Tài khoản Google"}</span>
          </p>

          {!spreadsheetId ? (
            <div className="space-y-4 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">
                Chọn spreadsheet có sẵn hoặc tạo mới để bắt đầu sync.
              </p>
              <SpreadsheetForm />
              <CreateSpreadsheetButton />
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Spreadsheet:{" "}
                <Link
                  href={getSpreadsheetUrlFromId(spreadsheetId)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-foreground hover:underline"
                >
                  Mở trên Google
                </Link>
              </p>
              <SyncSheetsButton disabled={!ready} />
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground">
                  Đổi spreadsheet
                </summary>
                <div className="mt-3 space-y-3 border-t pt-3">
                  <SpreadsheetForm />
                  <CreateSpreadsheetButton />
                </div>
              </details>
              <p className="text-xs text-muted-foreground">
                Cron Vercel: 02:00 sáng (VN) mỗi ngày — path{" "}
                <code>/api/cron/sync-sheets</code>
              </p>
            </div>
          )}

          <DisconnectButton />
        </div>
      )}
    </div>
  );
}
