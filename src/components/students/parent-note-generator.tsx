"use client";

import { useActionState, useMemo, useState } from "react";
import type { ActionState } from "@/lib/actions/types";
import {
  PARENT_NOTE_TEMPLATE_LABELS,
  type ParentNoteTemplate,
} from "@/lib/constants";
import {
  buildParentNote,
  type ParentNoteContext,
} from "@/lib/parent-note-templates";
import { CopyButton } from "@/components/shared/copy-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type ParentNoteGeneratorProps = {
  context: ParentNoteContext;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
};

export function ParentNoteGenerator({
  context,
  action,
}: ParentNoteGeneratorProps) {
  const [template, setTemplate] =
    useState<ParentNoteTemplate>("attendance_monthly");
  const [content, setContent] = useState(() =>
    buildParentNote("attendance_monthly", context),
  );
  const [state, formAction, pending] = useActionState(action, {});

  const preview = useMemo(
    () => buildParentNote(template, context),
    [template, context],
  );

  function applyTemplate() {
    setContent(preview);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[220px_1fr] sm:items-end">
        <div className="space-y-2">
          <Label htmlFor="template">Mẫu ghi chú</Label>
          <NativeSelect
            id="template"
            value={template}
            onChange={(event) =>
              setTemplate(event.target.value as ParentNoteTemplate)
            }
          >
            {Object.entries(PARENT_NOTE_TEMPLATE_LABELS).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ),
            )}
          </NativeSelect>
        </div>
        <Button type="button" variant="outline" onClick={applyTemplate}>
          Áp dụng mẫu vào nội dung
        </Button>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="template" value={template} />
        {state.error ? (
          <p className="text-sm text-destructive">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="text-sm text-emerald-600">{state.success}</p>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="content">Nội dung gửi phụ huynh</Label>
          <Textarea
            id="content"
            name="content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={10}
            required
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Đang lưu..." : "Lưu ghi chú"}
          </Button>
          <CopyButton text={content} />
        </div>
      </form>
    </div>
  );
}
