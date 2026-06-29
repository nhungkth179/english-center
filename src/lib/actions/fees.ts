"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/actions/types";
import { getDb } from "@/lib/db";
import { appSettings, feeOverrides, payments } from "@/lib/db/schema";

const feeOverrideSchema = z.object({
  classId: z.string().optional(),
  pricePerSession: z.coerce
    .number()
    .int("Học phí phải là số nguyên")
    .positive("Học phí phải lớn hơn 0"),
  reason: z.string().trim().optional(),
  validFrom: z.string().min(1, "Ngày bắt đầu là bắt buộc"),
  validTo: z.string().optional(),
});

const paymentSchema = z.object({
  amount: z.coerce
    .number()
    .int("Số tiền phải là số nguyên")
    .positive("Số tiền phải lớn hơn 0"),
  paidAt: z.string().min(1, "Ngày thanh toán là bắt buộc"),
  method: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

function revalidateFeePaths(studentId: string) {
  revalidatePath("/fees");
  revalidatePath(`/fees/students/${studentId}`);
  revalidatePath(`/students/${studentId}`);
  revalidatePath("/dashboard");
}

export async function createFeeOverride(
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const classIdRaw = String(formData.get("classId") ?? "").trim();
  const parsed = feeOverrideSchema.safeParse({
    classId: classIdRaw || undefined,
    pricePerSession: formData.get("pricePerSession"),
    reason: formData.get("reason") || undefined,
    validFrom: formData.get("validFrom"),
    validTo: formData.get("validTo") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db.insert(feeOverrides).values({
    studentId,
    classId: parsed.data.classId ?? null,
    pricePerSession: String(parsed.data.pricePerSession),
    reason: parsed.data.reason,
    validFrom: parsed.data.validFrom,
    validTo: parsed.data.validTo ?? null,
    updatedAt: new Date(),
  });

  revalidateFeePaths(studentId);
  return { success: "Đã thêm học phí custom" };
}

export async function deleteFeeOverride(overrideId: string, studentId: string) {
  const db = getDb();
  await db.delete(feeOverrides).where(eq(feeOverrides.id, overrideId));
  revalidateFeePaths(studentId);
}

export async function createPayment(
  studentId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = paymentSchema.safeParse({
    amount: formData.get("amount"),
    paidAt: formData.get("paidAt"),
    method: formData.get("method") || undefined,
    note: formData.get("note") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const db = getDb();
  await db.insert(payments).values({
    studentId,
    amount: String(parsed.data.amount),
    paidAt: new Date(parsed.data.paidAt),
    method: parsed.data.method,
    note: parsed.data.note,
  });

  revalidateFeePaths(studentId);
  return { success: "Đã ghi nhận thanh toán" };
}

export async function updateFeeSettings(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const excusedCountsAsBillable =
    formData.get("excusedCountsAsBillable") === "on" ? 1 : 0;

  const db = getDb();
  await db
    .insert(appSettings)
    .values({
      id: 1,
      excusedCountsAsBillable,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: appSettings.id,
      set: {
        excusedCountsAsBillable,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/fees");
  return { success: "Đã cập nhật cài đặt học phí" };
}
