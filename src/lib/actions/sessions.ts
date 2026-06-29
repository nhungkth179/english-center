"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { addDays } from "@/lib/format";
import { getDb } from "@/lib/db";
import { sessions } from "@/lib/db/schema";

const sessionSchema = z.object({
  classId: z.string().uuid("Chọn lớp"),
  startAt: z.string().min(1, "Thời gian bắt đầu là bắt buộc"),
  endAt: z.string().min(1, "Thời gian kết thúc là bắt buộc"),
  sessionType: z.enum(["group", "one_on_one", "makeup"]),
  status: z.enum(["scheduled", "completed", "cancelled"]),
  notes: z.string().trim().optional(),
  repeatWeeks: z.coerce.number().int().min(1).max(52).default(1),
});

function parseSessionForm(formData: FormData) {
  return sessionSchema.safeParse({
    classId: formData.get("classId"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    sessionType: formData.get("sessionType"),
    status: formData.get("status"),
    notes: formData.get("notes") || undefined,
    repeatWeeks: formData.get("repeatWeeks") || 1,
  });
}

export async function createSession(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseSessionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const startAt = new Date(parsed.data.startAt);
  const endAt = new Date(parsed.data.endAt);

  if (endAt <= startAt) {
    return { error: "Thời gian kết thúc phải sau thời gian bắt đầu" };
  }

  const db = getDb();
  const durationMs = endAt.getTime() - startAt.getTime();
  const rows = Array.from({ length: parsed.data.repeatWeeks }, (_, index) => {
    const sessionStart = addDays(startAt, index * 7);
    const sessionEnd = new Date(sessionStart.getTime() + durationMs);
    return {
      classId: parsed.data.classId,
      startAt: sessionStart,
      endAt: sessionEnd,
      sessionType: parsed.data.sessionType,
      status: parsed.data.status,
      notes: parsed.data.notes,
      updatedAt: new Date(),
    };
  });

  await db.insert(sessions).values(rows);

  revalidatePath("/sessions");
  revalidatePath("/dashboard");
  redirect("/sessions");
}

export async function updateSession(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = sessionSchema.safeParse({
    classId: formData.get("classId"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    sessionType: formData.get("sessionType"),
    status: formData.get("status"),
    notes: formData.get("notes") || undefined,
    repeatWeeks: 1,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const startAt = new Date(parsed.data.startAt);
  const endAt = new Date(parsed.data.endAt);

  if (endAt <= startAt) {
    return { error: "Thời gian kết thúc phải sau thời gian bắt đầu" };
  }

  const db = getDb();
  await db
    .update(sessions)
    .set({
      classId: parsed.data.classId,
      startAt,
      endAt,
      sessionType: parsed.data.sessionType,
      status: parsed.data.status,
      notes: parsed.data.notes,
      updatedAt: new Date(),
    })
    .where(eq(sessions.id, id));

  revalidatePath("/sessions");
  revalidatePath(`/sessions/${id}`);
  revalidatePath("/dashboard");
  return { success: "Đã cập nhật buổi học" };
}

export async function deleteSession(id: string) {
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.id, id));
  revalidatePath("/sessions");
  revalidatePath("/dashboard");
  redirect("/sessions");
}
