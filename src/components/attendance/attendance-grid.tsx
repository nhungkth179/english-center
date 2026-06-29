"use client";

import { useActionState, useEffect, useState } from "react";
import type { ActionState } from "@/lib/actions/types";
import {
  ATTENDANCE_STATUS_LABELS,
  type AttendanceStatus,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AttendanceRow = {
  studentId: string;
  fullName: string;
  status: AttendanceStatus;
  note: string;
};

type AttendanceGridProps = {
  sessionId: string;
  rows: AttendanceRow[];
  sessionStatus: string;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
};

const statusOptions = Object.entries(ATTENDANCE_STATUS_LABELS) as Array<
  [AttendanceStatus, string]
>;

function StatusQuickButtons({
  value,
  onChange,
}: {
  value: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {statusOptions.map(([status, label]) => (
        <Button
          key={status}
          type="button"
          size="sm"
          variant={value === status ? "default" : "outline"}
          className="h-10"
          onClick={() => onChange(status)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

export function AttendanceGrid({
  sessionId,
  rows,
  sessionStatus,
  action,
}: AttendanceGridProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [isMobile, setIsMobile] = useState(false);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    () => Object.fromEntries(rows.map((row) => [row.studentId, row.status])),
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  function setAllPresent() {
    setStatusMap((current) => {
      const next = { ...current };
      for (const row of rows) next[row.studentId] = "present";
      return next;
    });
    document
      .querySelectorAll<HTMLSelectElement>('select[name^="status_"]')
      .forEach((select) => {
        select.value = "present";
      });
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirect" value="stay" />
      <input type="hidden" name="sessionId" value={sessionId} />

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

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={setAllPresent}>
          Tất cả có mặt
        </Button>
      </div>

      <fieldset disabled={!isMobile} className="m-0 min-w-0 space-y-3 border-0 p-0 md:hidden">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Lớp chưa có học viên active
          </p>
        ) : (
          rows.map((row) => (
            <div key={row.studentId} className="rounded-lg border p-3">
              <p className="font-medium">{row.fullName}</p>
              <input
                type="hidden"
                name={`status_${row.studentId}`}
                value={statusMap[row.studentId] ?? row.status}
                readOnly
              />
              <div className="mt-3">
                <StatusQuickButtons
                  value={statusMap[row.studentId] ?? row.status}
                  onChange={(status) =>
                    setStatusMap((current) => ({
                      ...current,
                      [row.studentId]: status,
                    }))
                  }
                />
              </div>
              <Input
                className="mt-3"
                name={`note_${row.studentId}`}
                defaultValue={row.note}
                placeholder="Ghi chú nhanh"
              />
            </div>
          ))
        )}
      </fieldset>

      <fieldset disabled={isMobile} className="m-0 hidden min-w-0 rounded-lg border p-0 md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Học viên</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Ghi chú</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                  Lớp chưa có học viên active
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.studentId}>
                  <TableCell className="font-medium">{row.fullName}</TableCell>
                  <TableCell>
                    <NativeSelect
                      name={`status_${row.studentId}`}
                      defaultValue={row.status}
                      className="min-w-36"
                    >
                      {statusOptions.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </NativeSelect>
                  </TableCell>
                  <TableCell>
                    <Input
                      name={`note_${row.studentId}`}
                      defaultValue={row.note}
                      placeholder="Ghi chú nhanh"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </fieldset>

      <div
        className={cn(
          "flex flex-col gap-3 rounded-lg border bg-background p-3 sm:flex-row sm:items-center sm:justify-between",
          "md:static md:border-0 md:bg-transparent md:p-0",
          "fixed inset-x-0 bottom-0 z-30 border-t shadow-lg md:shadow-none",
        )}
      >
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="markCompleted"
            defaultChecked={sessionStatus !== "completed"}
          />
          Đánh dấu buổi học là &quot;Đã học&quot;
        </label>
        <Button
          type="submit"
          disabled={pending || rows.length === 0}
          className="w-full sm:w-auto"
        >
          {pending ? "Đang lưu..." : "Lưu điểm danh"}
        </Button>
      </div>

      <div className="h-24 md:hidden" aria-hidden />
    </form>
  );
}
