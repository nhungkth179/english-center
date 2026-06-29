import { asc, count, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { classFees, classes, courses, enrollments } from "@/lib/db/schema";

export async function listCourses() {
  const db = getDb();
  return db
    .select({
      course: courses,
      classCount: sql<number>`cast(count(${classes.id}) as int)`,
    })
    .from(courses)
    .leftJoin(classes, eq(classes.courseId, courses.id))
    .groupBy(courses.id)
    .orderBy(desc(courses.createdAt));
}

export async function listActiveCourses() {
  const db = getDb();
  return db
    .select()
    .from(courses)
    .where(eq(courses.status, "active"))
    .orderBy(asc(courses.name));
}

export async function getCourseById(id: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, id))
    .limit(1);
  return row ?? null;
}

export async function listClassesByCourse(courseId: string) {
  const db = getDb();
  return db
    .select({
      class: classes,
      fee: classFees,
      studentCount: sql<number>`cast(count(${enrollments.id}) filter (where ${enrollments.status} = 'active') as int)`,
    })
    .from(classes)
    .leftJoin(classFees, eq(classFees.classId, classes.id))
    .leftJoin(enrollments, eq(enrollments.classId, classes.id))
    .where(eq(classes.courseId, courseId))
    .groupBy(classes.id, classFees.id)
    .orderBy(asc(classes.name));
}
