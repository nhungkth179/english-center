import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  appSettings,
  attendances,
  classFees,
  classes,
  feeOverrides,
  payments,
  sessions,
  students,
} from "@/lib/db/schema";
import type { AttendanceStatus } from "@/lib/constants";
import {
  calculateMonthlyFees,
  getMonthRange,
  parseMoney,
  type BillableSessionRow,
  type FeeOverrideRecord,
  type MonthlyFeeResult,
} from "@/lib/fees/calculations";

export async function getAppSettings() {
  const db = getDb();
  const [settings] = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.id, 1))
    .limit(1);

  if (!settings) {
    await db.insert(appSettings).values({ id: 1 });
    return { id: 1, excusedCountsAsBillable: 0, updatedAt: new Date() };
  }

  return settings;
}

export async function listBillableSessionsInRange(
  start: Date,
  end: Date,
  studentId?: string,
) {
  const db = getDb();
  const settings = await getAppSettings();

  const rows = await db
    .select({
      studentId: attendances.studentId,
      classId: sessions.classId,
      sessionId: sessions.id,
      sessionDate: sessions.startAt,
      attendanceStatus: attendances.status,
    })
    .from(attendances)
    .innerJoin(sessions, eq(attendances.sessionId, sessions.id))
    .where(
      and(
        eq(sessions.status, "completed"),
        sql`${sessions.startAt} >= ${start}`,
        sql`${sessions.startAt} < ${end}`,
        studentId ? eq(attendances.studentId, studentId) : undefined,
      ),
    );

  return {
    settings,
    sessions: rows.map((row) => ({
      ...row,
      attendanceStatus: row.attendanceStatus as AttendanceStatus,
      sessionDate: new Date(row.sessionDate),
    })) satisfies BillableSessionRow[],
  };
}

async function loadFeeContext(studentIds: string[]) {
  const db = getDb();

  const [classFeeRows, classRows, overrideRows] = await Promise.all([
    db.select().from(classFees),
    db.select({ id: classes.id, name: classes.name }).from(classes),
    studentIds.length
      ? db
          .select()
          .from(feeOverrides)
          .where(inArray(feeOverrides.studentId, studentIds))
      : Promise.resolve([]),
  ]);

  const classFeesMap = Object.fromEntries(
    classFeeRows.map((row) => [row.classId, row.pricePerSession]),
  );
  const classNames = Object.fromEntries(
    classRows.map((row) => [row.id, row.name]),
  );
  const overridesByStudent = new Map<string, FeeOverrideRecord[]>();

  for (const row of overrideRows) {
    const list = overridesByStudent.get(row.studentId) ?? [];
    list.push({
      id: row.id,
      studentId: row.studentId,
      classId: row.classId,
      pricePerSession: row.pricePerSession,
      reason: row.reason,
      validFrom: row.validFrom,
      validTo: row.validTo,
    });
    overridesByStudent.set(row.studentId, list);
  }

  return { classFeesMap, classNames, overridesByStudent };
}

export async function calculateStudentMonthlyFee(
  studentId: string,
  year: number,
  month: number,
): Promise<MonthlyFeeResult & { excusedCountsAsBillable: boolean }> {
  const { start, end } = getMonthRange(year, month);
  const { settings, sessions: sessionRows } = await listBillableSessionsInRange(
    start,
    end,
    studentId,
  );
  const { classFeesMap, classNames, overridesByStudent } = await loadFeeContext([
    studentId,
  ]);

  const result = calculateMonthlyFees(
    sessionRows,
    classNames,
    classFeesMap,
    overridesByStudent.get(studentId) ?? [],
    settings.excusedCountsAsBillable === 1,
  );

  return {
    ...result,
    excusedCountsAsBillable: settings.excusedCountsAsBillable === 1,
  };
}

export async function calculateStudentLifetimeFees(studentId: string) {
  const db = getDb();
  const settings = await getAppSettings();

  const { sessions: sessionRows } = await listBillableSessionsInRange(
    new Date(2000, 0, 1),
    new Date(2100, 0, 1),
    studentId,
  );

  const { classFeesMap, classNames, overridesByStudent } = await loadFeeContext([
    studentId,
  ]);

  return calculateMonthlyFees(
    sessionRows,
    classNames,
    classFeesMap,
    overridesByStudent.get(studentId) ?? [],
    settings.excusedCountsAsBillable === 1,
  );
}

export async function getStudentPayments(studentId: string) {
  const db = getDb();
  return db
    .select()
    .from(payments)
    .where(eq(payments.studentId, studentId))
    .orderBy(desc(payments.paidAt));
}

export async function getStudentPaymentsTotal(studentId: string) {
  const db = getDb();
  const [row] = await db
    .select({
      total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
    })
    .from(payments)
    .where(eq(payments.studentId, studentId));

  return parseMoney(row?.total ?? 0);
}

export async function getStudentFeeBalance(studentId: string) {
  const [lifetimeFees, paidTotal] = await Promise.all([
    calculateStudentLifetimeFees(studentId),
    getStudentPaymentsTotal(studentId),
  ]);

  return {
    lifetimeFees: lifetimeFees.total,
    paidTotal,
    balance: lifetimeFees.total - paidTotal,
    lines: lifetimeFees.lines,
  };
}

export async function listStudentsFeeOverview(year: number, month: number) {
  const db = getDb();
  const settings = await getAppSettings();
  const { start, end } = getMonthRange(year, month);

  const activeStudents = await db
    .select()
    .from(students)
    .where(eq(students.status, "active"))
    .orderBy(asc(students.fullName));

  const studentIds = activeStudents.map((student) => student.id);
  if (studentIds.length === 0) return [];

  const { sessions: sessionRows } = await listBillableSessionsInRange(start, end);
  const { classFeesMap, classNames, overridesByStudent } =
    await loadFeeContext(studentIds);

  const paymentTotals = await db
    .select({
      studentId: payments.studentId,
      total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
    })
    .from(payments)
    .where(inArray(payments.studentId, studentIds))
    .groupBy(payments.studentId);

  const paidMap = new Map(
    paymentTotals.map((row) => [row.studentId, parseMoney(row.total)]),
  );

  const lifetimeSessions = await listBillableSessionsInRange(
    new Date(2000, 0, 1),
    new Date(2100, 0, 1),
  );

  return activeStudents.map((student) => {
    const monthlySessions = sessionRows.filter(
      (row) => row.studentId === student.id,
    );
    const allSessions = lifetimeSessions.sessions.filter(
      (row) => row.studentId === student.id,
    );
    const overrides = overridesByStudent.get(student.id) ?? [];

    const monthly = calculateMonthlyFees(
      monthlySessions,
      classNames,
      classFeesMap,
      overrides,
      settings.excusedCountsAsBillable === 1,
    );
    const lifetime = calculateMonthlyFees(
      allSessions,
      classNames,
      classFeesMap,
      overrides,
      settings.excusedCountsAsBillable === 1,
    );
    const paidTotal = paidMap.get(student.id) ?? 0;

    return {
      student,
      monthlyFee: monthly.total,
      monthlySessions: monthly.lines.reduce(
        (sum, line) => sum + line.sessionCount,
        0,
      ),
      lifetimeFee: lifetime.total,
      paidTotal,
      balance: lifetime.total - paidTotal,
    };
  });
}

export async function listStudentsWithDebt() {
  const overview = await listStudentsFeeOverview(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
  );
  return overview
    .filter((row) => row.balance > 0)
    .sort((a, b) => b.balance - a.balance);
}

export async function getStudentFeeOverrides(studentId: string) {
  const db = getDb();
  return db
    .select({
      override: feeOverrides,
      class: classes,
    })
    .from(feeOverrides)
    .leftJoin(classes, eq(feeOverrides.classId, classes.id))
    .where(eq(feeOverrides.studentId, studentId))
    .orderBy(desc(feeOverrides.createdAt));
}
