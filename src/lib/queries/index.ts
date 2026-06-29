import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  attendances,
  classFees,
  classes,
  courses,
  enrollments,
  parentNotes,
  progressNotes,
  sessions,
  students,
} from "@/lib/db/schema";

export async function listStudents(search?: string) {
  const db = getDb();
  const query = db
    .select()
    .from(students)
    .orderBy(desc(students.createdAt));

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    return query.where(
      or(
        ilike(students.fullName, term),
        ilike(students.phone, term),
        ilike(students.parentContact, term),
      ),
    );
  }

  return query;
}

export async function getStudentById(id: string) {
  const db = getDb();
  const [student] = await db
    .select()
    .from(students)
    .where(eq(students.id, id))
    .limit(1);
  return student ?? null;
}

export async function getStudentEnrollments(studentId: string) {
  const db = getDb();
  return db
    .select({
      enrollment: enrollments,
      class: classes,
      course: courses,
      fee: classFees,
    })
    .from(enrollments)
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .leftJoin(courses, eq(classes.courseId, courses.id))
    .leftJoin(classFees, eq(classFees.classId, classes.id))
    .where(eq(enrollments.studentId, studentId))
    .orderBy(asc(classes.name));
}

export async function listClasses() {
  const db = getDb();
  return db
    .select({
      class: classes,
      course: courses,
      fee: classFees,
      studentCount: sql<number>`cast(count(${enrollments.id}) filter (where ${enrollments.status} = 'active') as int)`,
    })
    .from(classes)
    .leftJoin(courses, eq(classes.courseId, courses.id))
    .leftJoin(classFees, eq(classFees.classId, classes.id))
    .leftJoin(enrollments, eq(enrollments.classId, classes.id))
    .groupBy(classes.id, classFees.id, courses.id)
    .orderBy(desc(classes.createdAt));
}

export async function getClassById(id: string) {
  const db = getDb();
  const [row] = await db
    .select({
      class: classes,
      course: courses,
      fee: classFees,
    })
    .from(classes)
    .leftJoin(courses, eq(classes.courseId, courses.id))
    .leftJoin(classFees, eq(classFees.classId, classes.id))
    .where(eq(classes.id, id))
    .limit(1);
  return row ?? null;
}

export async function getClassEnrollments(classId: string) {
  const db = getDb();
  return db
    .select({
      enrollment: enrollments,
      student: students,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .where(eq(enrollments.classId, classId))
    .orderBy(asc(students.fullName));
}

export async function listActiveStudents() {
  const db = getDb();
  return db
    .select({ id: students.id, fullName: students.fullName })
    .from(students)
    .where(eq(students.status, "active"))
    .orderBy(asc(students.fullName));
}

export async function listSessionsInRange(start: Date, end: Date) {
  const db = getDb();
  return db
    .select({
      session: sessions,
      class: classes,
    })
    .from(sessions)
    .innerJoin(classes, eq(sessions.classId, classes.id))
    .where(
      sql`${sessions.startAt} >= ${start} and ${sessions.startAt} < ${end}`,
    )
    .orderBy(asc(sessions.startAt));
}

export async function getSessionById(id: string) {
  const db = getDb();
  const [row] = await db
    .select({
      session: sessions,
      class: classes,
    })
    .from(sessions)
    .innerJoin(classes, eq(sessions.classId, classes.id))
    .where(eq(sessions.id, id))
    .limit(1);
  return row ?? null;
}

export async function getDashboardStats() {
  const db = getDb();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const [[activeStudents], [todaySessions], [activeClasses]] = await Promise.all([
    db
      .select({ value: count() })
      .from(students)
      .where(eq(students.status, "active")),
    db
      .select({ value: count() })
      .from(sessions)
      .where(
        sql`${sessions.startAt} >= ${todayStart} and ${sessions.startAt} < ${todayEnd} and ${sessions.status} != 'cancelled'`,
      ),
    db
      .select({ value: count() })
      .from(classes),
  ]);

  return {
    activeStudents: activeStudents?.value ?? 0,
    todaySessions: todaySessions?.value ?? 0,
    activeClasses: activeClasses?.value ?? 0,
  };
}

export async function listUpcomingSessionsForAttendance(days = 14) {
  const db = getDb();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + days);

  return db
    .select({
      session: sessions,
      class: classes,
      attendanceCount: sql<number>`cast(count(${attendances.id}) as int)`,
    })
    .from(sessions)
    .innerJoin(classes, eq(sessions.classId, classes.id))
    .leftJoin(attendances, eq(attendances.sessionId, sessions.id))
    .where(
      and(
        sql`${sessions.startAt} >= ${start}`,
        sql`${sessions.startAt} < ${end}`,
        sql`${sessions.status} != 'cancelled'`,
      ),
    )
    .groupBy(sessions.id, classes.id)
    .orderBy(asc(sessions.startAt));
}

export async function getSessionAttendanceGrid(sessionId: string) {
  const db = getDb();
  const sessionRow = await getSessionById(sessionId);
  if (!sessionRow) return null;

  const rows = await db
    .select({
      student: students,
      enrollment: enrollments,
      attendance: attendances,
    })
    .from(enrollments)
    .innerJoin(students, eq(enrollments.studentId, students.id))
    .leftJoin(
      attendances,
      and(
        eq(attendances.sessionId, sessionId),
        eq(attendances.studentId, students.id),
      ),
    )
    .where(
      and(
        eq(enrollments.classId, sessionRow.session.classId),
        eq(enrollments.status, "active"),
      ),
    )
    .orderBy(asc(students.fullName));

  return { ...sessionRow, rows };
}

function getMonthRange(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
}

export async function getStudentMonthlyAttendance(
  studentId: string,
  year: number,
  month: number,
) {
  const db = getDb();
  const { start, end } = getMonthRange(year, month);

  const records = await db
    .select({
      attendance: attendances,
      session: sessions,
      class: classes,
    })
    .from(attendances)
    .innerJoin(sessions, eq(attendances.sessionId, sessions.id))
    .innerJoin(classes, eq(sessions.classId, classes.id))
    .where(
      and(
        eq(attendances.studentId, studentId),
        eq(sessions.status, "completed"),
        sql`${sessions.startAt} >= ${start}`,
        sql`${sessions.startAt} < ${end}`,
      ),
    )
    .orderBy(desc(sessions.startAt));

  const presentCount = records.filter(
    (r) => r.attendance.status === "present",
  ).length;
  const lateCount = records.filter((r) => r.attendance.status === "late").length;
  const absentCount = records.filter(
    (r) => r.attendance.status === "absent",
  ).length;
  const excusedCount = records.filter(
    (r) => r.attendance.status === "excused",
  ).length;
  const totalSessions = records.length;
  const attended = presentCount + lateCount;
  const attendanceRate =
    totalSessions > 0 ? Math.round((attended / totalSessions) * 100) : 0;

  return {
    records,
    presentCount,
    lateCount,
    absentCount,
    excusedCount,
    totalSessions,
    attendanceRate,
  };
}

export async function getStudentProgressNotes(studentId: string) {
  const db = getDb();
  return db
    .select()
    .from(progressNotes)
    .where(eq(progressNotes.studentId, studentId))
    .orderBy(desc(progressNotes.recordedAt))
    .limit(10);
}

export async function getStudentParentNotes(studentId: string) {
  const db = getDb();
  return db
    .select()
    .from(parentNotes)
    .where(eq(parentNotes.studentId, studentId))
    .orderBy(desc(parentNotes.createdAt))
    .limit(10);
}

export async function getLatestProgressNote(studentId: string) {
  const db = getDb();
  const [note] = await db
    .select()
    .from(progressNotes)
    .where(eq(progressNotes.studentId, studentId))
    .orderBy(desc(progressNotes.recordedAt))
    .limit(1);
  return note ?? null;
}
