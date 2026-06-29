import type { AttendanceStatus } from "@/lib/constants";

export type FeeOverrideRecord = {
  id: string;
  studentId: string;
  classId: string | null;
  pricePerSession: string;
  reason: string | null;
  validFrom: string;
  validTo: string | null;
};

export type BillableSessionRow = {
  studentId: string;
  classId: string;
  sessionId: string;
  sessionDate: Date;
  attendanceStatus: AttendanceStatus;
};

export type FeeLineItem = {
  classId: string;
  className: string;
  sessionCount: number;
  unitPrice: number;
  amount: number;
};

export type MonthlyFeeResult = {
  lines: FeeLineItem[];
  total: number;
};

export function isBillableAttendance(
  status: AttendanceStatus,
  excusedCountsAsBillable: boolean,
) {
  if (status === "present" || status === "late") return true;
  if (status === "excused" && excusedCountsAsBillable) return true;
  return false;
}

export function parseMoney(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return 0;
  return typeof value === "string" ? Number(value) : value;
}

function isOverrideActive(
  override: FeeOverrideRecord,
  classId: string,
  sessionDate: Date,
) {
  if (override.classId && override.classId !== classId) return false;

  const sessionDay = sessionDate.toISOString().slice(0, 10);
  if (override.validFrom > sessionDay) return false;
  if (override.validTo && override.validTo < sessionDay) return false;

  return true;
}

export function resolveUnitPrice(
  classId: string,
  classDefaultPrice: string,
  overrides: FeeOverrideRecord[],
  sessionDate: Date,
) {
  const classOverride = overrides.find(
    (item) =>
      item.classId === classId && isOverrideActive(item, classId, sessionDate),
  );
  if (classOverride) return parseMoney(classOverride.pricePerSession);

  const globalOverride = overrides.find(
    (item) => !item.classId && isOverrideActive(item, classId, sessionDate),
  );
  if (globalOverride) return parseMoney(globalOverride.pricePerSession);

  return parseMoney(classDefaultPrice);
}

export function calculateMonthlyFees(
  sessions: BillableSessionRow[],
  classNames: Record<string, string>,
  classFees: Record<string, string>,
  overrides: FeeOverrideRecord[],
  excusedCountsAsBillable: boolean,
): MonthlyFeeResult {
  const lineMap = new Map<string, { count: number; amount: number; unitPrices: number[] }>();

  for (const row of sessions) {
    if (!isBillableAttendance(row.attendanceStatus, excusedCountsAsBillable)) {
      continue;
    }

    const unitPrice = resolveUnitPrice(
      row.classId,
      classFees[row.classId] ?? "0",
      overrides,
      row.sessionDate,
    );

    const existing = lineMap.get(row.classId) ?? {
      count: 0,
      amount: 0,
      unitPrices: [],
    };
    existing.count += 1;
    existing.amount += unitPrice;
    existing.unitPrices.push(unitPrice);
    lineMap.set(row.classId, existing);
  }

  const lines: FeeLineItem[] = Array.from(lineMap.entries()).map(
    ([classId, value]) => ({
      classId,
      className: classNames[classId] ?? "Lớp",
      sessionCount: value.count,
      unitPrice:
        value.unitPrices.length > 0
          ? Math.round(value.amount / value.unitPrices.length)
          : 0,
      amount: value.amount,
    }),
  );

  return {
    lines: lines.sort((a, b) => a.className.localeCompare(b.className)),
    total: lines.reduce((sum, line) => sum + line.amount, 0),
  };
}

export function getMonthRange(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
}
