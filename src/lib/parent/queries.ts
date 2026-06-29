import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { parentAccessTokens, students } from "@/lib/db/schema";

export async function getValidParentToken(token: string) {
  const db = getDb();
  const [row] = await db
    .select({
      token: parentAccessTokens,
      student: students,
    })
    .from(parentAccessTokens)
    .innerJoin(students, eq(parentAccessTokens.studentId, students.id))
    .where(
      and(
        eq(parentAccessTokens.token, token),
        isNull(parentAccessTokens.revokedAt),
      ),
    )
    .limit(1);

  if (!row) return null;

  if (row.token.expiresAt && new Date(row.token.expiresAt) < new Date()) {
    return null;
  }

  return row;
}

export async function listParentTokensForStudent(studentId: string) {
  const db = getDb();
  return db
    .select()
    .from(parentAccessTokens)
    .where(eq(parentAccessTokens.studentId, studentId))
    .orderBy(desc(parentAccessTokens.createdAt));
}
