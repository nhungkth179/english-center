"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { classFees, classes } from "@/lib/db/schema";

const classSchema = z.object({
  name: z.string().trim().min(1, "Tên lớp là bắt buộc"),
  courseId: z.union([z.string().uuid(), z.literal("")]),
  description: z.string().trim().optional(),
  pricePerSession: z.coerce
    .number()
    .int("Học phí phải là số nguyên")
    .positive("Học phí phải lớn hơn 0"),
});

function parseClassForm(formData: FormData) {
  const courseId = formData.get("courseId");
  return classSchema.safeParse({
    name: formData.get("name"),
    courseId: typeof courseId === "string" && courseId.length > 0 ? courseId : "",
    description: formData.get("description") || undefined,
    pricePerSession: formData.get("pricePerSession"),
  });
}

export async function createClass(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const { pricePerSession, courseId, ...classData } = parsed.data;
  const db = getDb();

  const [created] = await db
    .insert(classes)
    .values({
      ...classData,
      courseId: courseId || null,
      updatedAt: new Date(),
    })
    .returning({ id: classes.id });

  await db.insert(classFees).values({
    classId: created.id,
    pricePerSession: String(pricePerSession),
    updatedAt: new Date(),
  });

  revalidatePath("/classes");
  revalidatePath("/courses");
  revalidatePath("/dashboard");
  redirect(`/classes/${created.id}`);
}

export async function updateClass(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseClassForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const { pricePerSession, courseId, ...classData } = parsed.data;
  const db = getDb();

  await db
    .update(classes)
    .set({
      ...classData,
      courseId: courseId || null,
      updatedAt: new Date(),
    })
    .where(eq(classes.id, id));

  const [existingFee] = await db
    .select()
    .from(classFees)
    .where(eq(classFees.classId, id))
    .limit(1);

  if (existingFee) {
    await db
      .update(classFees)
      .set({
        pricePerSession: String(pricePerSession),
        updatedAt: new Date(),
      })
      .where(eq(classFees.id, existingFee.id));
  } else {
    await db.insert(classFees).values({
      classId: id,
      pricePerSession: String(pricePerSession),
      updatedAt: new Date(),
    });
  }

  revalidatePath("/classes");
  revalidatePath(`/classes/${id}`);
  revalidatePath("/courses");
  revalidatePath("/dashboard");
  return { success: "Đã cập nhật lớp học" };
}

export async function deleteClass(id: string) {
  const db = getDb();
  await db.delete(classes).where(eq(classes.id, id));
  revalidatePath("/classes");
  revalidatePath("/courses");
  revalidatePath("/dashboard");
  redirect("/classes");
}
