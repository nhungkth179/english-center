"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { progressNotes } from "@/lib/db/schema";

const progressNoteSchema = z.object({
  content: z.string().trim().min(1, "Nội dung tiến độ là bắt buộc"),
  skills: z.string().trim().optional(),
  level: z.string().trim().optional(),
});

export async function createProgressNote(
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = progressNoteSchema.safeParse({
    content: formData.get("content"),
    skills: formData.get("skills") || undefined,
    level: formData.get("level") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db.insert(progressNotes).values({
    studentId,
    ...parsed.data,
  });

  revalidatePath(`/students/${studentId}`);
  return { success: "Đã ghi nhận tiến độ" };
}
