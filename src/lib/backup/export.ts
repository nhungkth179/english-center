import { getDb } from "@/lib/db";
import {
  appSettings,
  attendances,
  classFees,
  classes,
  courseMaterials,
  courses,
  enrollments,
  feeOverrides,
  googleSheetsConnections,
  parentAccessTokens,
  parentNotes,
  payments,
  progressNotes,
  sessions,
  students,
} from "@/lib/db/schema";

export async function exportDatabaseBackup() {
  const db = getDb();

  const [
    studentRows,
    courseRows,
    courseMaterialRows,
    classRows,
    classFeeRows,
    enrollmentRows,
    sessionRows,
    attendanceRows,
    feeOverrideRows,
    paymentRows,
    progressNoteRows,
    parentNoteRows,
    parentTokenRows,
    settingsRows,
    googleSheetsRows,
  ] = await Promise.all([
    db.select().from(students),
    db.select().from(courses),
    db.select().from(courseMaterials),
    db.select().from(classes),
    db.select().from(classFees),
    db.select().from(enrollments),
    db.select().from(sessions),
    db.select().from(attendances),
    db.select().from(feeOverrides),
    db.select().from(payments),
    db.select().from(progressNotes),
    db.select().from(parentNotes),
    db.select().from(parentAccessTokens),
    db.select().from(appSettings),
    db.select().from(googleSheetsConnections),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    tables: {
      students: studentRows,
      courses: courseRows,
      courseMaterials: courseMaterialRows,
      classes: classRows,
      classFees: classFeeRows,
      enrollments: enrollmentRows,
      sessions: sessionRows,
      attendances: attendanceRows,
      feeOverrides: feeOverrideRows,
      payments: paymentRows,
      progressNotes: progressNoteRows,
      parentNotes: parentNoteRows,
      parentAccessTokens: parentTokenRows,
      appSettings: settingsRows,
      googleSheetsConnections: googleSheetsRows,
    },
  };
}
