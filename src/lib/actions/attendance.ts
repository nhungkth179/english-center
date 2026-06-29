"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { attendances, enrollments, sessions } from "@/lib/db/schema";

const attendanceStatusSchema = z.enum([
  "present",
  "absent",
  "late",
  "excused",
]);

export async function saveSessionAttendance(
  sessionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const db = getDb();

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1);

  if (!session) {
    return { error: "Không tìm thấy buổi học" };
  }

  const enrolledStudents = await db
    .select({ studentId: enrollments.studentId })
    .from(enrollments)
    .where(
      and(
        eq(enrollments.classId, session.classId),
        eq(enrollments.status, "active"),
      ),
    );

  if (enrolledStudents.length === 0) {
    return { error: "Lớp chưa có học viên active để điểm danh" };
  }

  for (const { studentId } of enrolledStudents) {
    const rawStatus = formData.get(`status_${studentId}`);
    const parsed = attendanceStatusSchema.safeParse(rawStatus);
    const status = parsed.success ? parsed.data : "absent";
    const note = String(formData.get(`note_${studentId}`) ?? "").trim() || null;

    await db
      .insert(attendances)
      .values({
        sessionId,
        studentId,
        status,
        note,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [attendances.sessionId, attendances.studentId],
        set: {
          status,
          note,
          updatedAt: new Date(),
        },
      });
  }

  if (formData.get("markCompleted") === "on") {
    await db
      .update(sessions)
      .set({ status: "completed", updatedAt: new Date() })
      .where(eq(sessions.id, sessionId));
  }

  revalidatePath("/attendance");
  revalidatePath(`/attendance/${sessionId}`);
  revalidatePath("/dashboard");
  revalidatePath("/students");

  if (formData.get("redirect") === "stay") {
    return { success: "Đã lưu điểm danh" };
  }

  redirect("/attendance");
}
