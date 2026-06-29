"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { enrollments } from "@/lib/db/schema";

const enrollmentSchema = z.object({
  studentId: z.string().uuid("Chọn học viên"),
  status: z.enum(["active", "paused", "completed"]).default("active"),
  notes: z.string().trim().optional(),
});

export async function enrollStudent(
  classId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = enrollmentSchema.safeParse({
    studentId: formData.get("studentId"),
    status: formData.get("status") || "active",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();

  const [existing] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.classId, classId),
        eq(enrollments.studentId, parsed.data.studentId),
      ),
    )
    .limit(1);

  if (existing) {
    return { error: "Học viên đã có trong lớp này" };
  }

  await db.insert(enrollments).values({
    classId,
    studentId: parsed.data.studentId,
    status: parsed.data.status,
    notes: parsed.data.notes,
    updatedAt: new Date(),
  });

  revalidatePath(`/classes/${classId}`);
  revalidatePath("/students");
  return { success: "Đã thêm học viên vào lớp" };
}

export async function updateEnrollmentStatus(
  enrollmentId: string,
  classId: string,
  formData: FormData,
) {
  const status = formData.get("status");
  if (status !== "active" && status !== "paused" && status !== "completed") {
    return;
  }

  const db = getDb();
  await db
    .update(enrollments)
    .set({ status, updatedAt: new Date() })
    .where(eq(enrollments.id, enrollmentId));

  revalidatePath(`/classes/${classId}`);
  revalidatePath("/students");
}

export async function removeEnrollment(enrollmentId: string, classId: string) {
  const db = getDb();
  await db.delete(enrollments).where(eq(enrollments.id, enrollmentId));
  revalidatePath(`/classes/${classId}`);
  revalidatePath("/students");
}
