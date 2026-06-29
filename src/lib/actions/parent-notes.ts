"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { parentNotes } from "@/lib/db/schema";

const parentNoteSchema = z.object({
  template: z.string().trim().optional(),
  content: z.string().trim().min(1, "Nội dung ghi chú là bắt buộc"),
});

export async function saveParentNote(
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parentNoteSchema.safeParse({
    template: formData.get("template") || undefined,
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db.insert(parentNotes).values({
    studentId,
    template: parsed.data.template ?? null,
    content: parsed.data.content,
  });

  revalidatePath(`/students/${studentId}`);
  return { success: "Đã lưu ghi chú gửi phụ huynh" };
}
