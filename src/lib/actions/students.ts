"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { students } from "@/lib/db/schema";

const studentSchema = z.object({
  fullName: z.string().trim().min(1, "Họ tên là bắt buộc"),
  phone: z.string().trim().optional(),
  parentContact: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  status: z.enum(["active", "paused", "completed"]),
  enrolledAt: z.string().min(1, "Ngày ghi danh là bắt buộc"),
});

function parseStudentForm(formData: FormData) {
  return studentSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    parentContact: formData.get("parentContact") || undefined,
    notes: formData.get("notes") || undefined,
    status: formData.get("status"),
    enrolledAt: formData.get("enrolledAt"),
  });
}

export async function createStudent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseStudentForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  const [created] = await db
    .insert(students)
    .values({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .returning({ id: students.id });

  revalidatePath("/students");
  revalidatePath("/dashboard");
  redirect(`/students/${created.id}`);
}

export async function updateStudent(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseStudentForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db
    .update(students)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(students.id, id));

  revalidatePath("/students");
  revalidatePath(`/students/${id}`);
  revalidatePath("/dashboard");
  return { success: "Đã cập nhật học viên" };
}

export async function deleteStudent(id: string) {
  const db = getDb();
  await db.delete(students).where(eq(students.id, id));
  revalidatePath("/students");
  revalidatePath("/dashboard");
  redirect("/students");
}
