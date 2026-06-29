"use server";

import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { parentAccessTokens } from "@/lib/db/schema";

export async function createParentAccessToken(studentId: string, label?: string) {
  const db = getDb();
  const token = randomBytes(24).toString("hex");

  const [created] = await db
    .insert(parentAccessTokens)
    .values({
      studentId,
      token,
      label: label?.trim() || "Link phụ huynh",
    })
    .returning();

  revalidatePath(`/students/${studentId}`);
  return created;
}

export async function revokeParentAccessToken(tokenId: string, studentId: string) {
  const db = getDb();
  await db
    .update(parentAccessTokens)
    .set({ revokedAt: new Date() })
    .where(eq(parentAccessTokens.id, tokenId));

  revalidatePath(`/students/${studentId}`);
}
