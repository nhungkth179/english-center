"use server";

import { count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { classes, courses } from "@/lib/db/schema";

const courseSchema = z.object({
  name: z.string().trim().min(1, "Tên khóa học là bắt buộc"),
  level: z.string().trim().optional(),
  code: z.string().trim().optional(),
  description: z.string().trim().optional(),
  status: z.enum(["active", "archived"]),
});

function parseCourseForm(formData: FormData) {
  return courseSchema.safeParse({
    name: formData.get("name"),
    level: formData.get("level") || undefined,
    code: formData.get("code") || undefined,
    description: formData.get("description") || undefined,
    status: formData.get("status"),
  });
}

export async function createCourse(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseCourseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  const [created] = await db
    .insert(courses)
    .values({
      ...parsed.data,
      code: parsed.data.code || null,
      updatedAt: new Date(),
    })
    .returning({ id: courses.id });

  revalidatePath("/courses");
  revalidatePath("/classes");
  revalidatePath("/dashboard");
  redirect(`/courses/${created.id}`);
}

export async function updateCourse(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseCourseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db
    .update(courses)
    .set({
      ...parsed.data,
      code: parsed.data.code || null,
      updatedAt: new Date(),
    })
    .where(eq(courses.id, id));

  revalidatePath("/courses");
  revalidatePath(`/courses/${id}`);
  revalidatePath("/classes");
  return { success: "Đã cập nhật khóa học" };
}

export async function deleteCourse(id: string) {
  const db = getDb();
  const [linked] = await db
    .select({ value: count() })
    .from(classes)
    .where(eq(classes.courseId, id));

  if ((linked?.value ?? 0) > 0) {
    redirect(`/courses/${id}?error=${encodeURIComponent("Không thể xóa khóa đang có lớp gắn")}`);
  }

  await db.delete(courses).where(eq(courses.id, id));
  revalidatePath("/courses");
  revalidatePath("/classes");
  revalidatePath("/dashboard");
  redirect("/courses");
}
