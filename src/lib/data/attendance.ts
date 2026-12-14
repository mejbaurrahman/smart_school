import "server-only";
import { and, asc, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";

const at = schema.attendance;

export async function attendanceDay(day: string) {
  const [students, staffCount, byStatus, entries, staffToday] = await Promise.all([
    db.select({ n: count() }).from(schema.students).where(eq(schema.students.status, "active")),
    db.select({ n: count() }).from(schema.staff).where(eq(schema.staff.active, true)),
    db
      .select({ kind: sql<string>`case when ${at.studentId} is not null then 'student' else 'staff' end`, status: at.status, n: count() })
      .from(at)
      .where(eq(at.day, day))
      .groupBy(sql`1`, at.status),
    db
      .select({
        time: at.inTime,
        status: at.status,
        device: at.device,
        student: schema.students.name,
        classLevel: schema.students.classLevel,
        section: schema.students.section,
        staff: schema.staff.name,
        subject: schema.staff.subject,
      })
      .from(at)
      .leftJoin(schema.students, eq(schema.students.id, at.studentId))
      .leftJoin(schema.staff, eq(schema.staff.id, at.staffId))
      .where(and(eq(at.day, day), isNotNull(at.inTime)))
      .orderBy(desc(at.inTime))
      .limit(30),
    db
      .select({ id: schema.staff.id, name: schema.staff.name, subject: schema.staff.subject, status: at.status, inTime: at.inTime, outTime: at.outTime })
      .from(schema.staff)
      .leftJoin(at, and(eq(at.staffId, schema.staff.id), eq(at.day, day)))
      .where(eq(schema.staff.active, true))
      .orderBy(asc(schema.staff.sortOrder), asc(schema.staff.name)),
  ]);
  const tally = (kind: string, ...st: string[]) => byStatus.filter((r) => r.kind === kind && st.includes(r.status)).reduce((a, r) => a + r.n, 0);
  return {
    students: students[0].n,
    staff: staffCount[0].n,
    studentsPresent: tally("student", "present", "late"),
    studentsMarked: tally("student", "present", "late", "absent", "leave"),
    staffPresent: tally("staff", "present", "late"),
    late: tally("student", "late") + tally("staff", "late"),
    entries,
    staffToday,
  };
}

/** Students of one class/section with their status on `day` (null = not marked yet). */
export async function rollCall(classLevel: number, section: string, day: string) {
  return db
    .select({ id: schema.students.id, name: schema.students.name, roll: schema.students.roll, status: at.status })
    .from(schema.students)
    .leftJoin(at, and(eq(at.studentId, schema.students.id), eq(at.day, day)))
    .where(and(eq(schema.students.status, "active"), eq(schema.students.classLevel, classLevel), eq(schema.students.section, section)))
    .orderBy(asc(schema.students.roll), asc(schema.students.name));
}

export async function sectionsOf(classLevel: number) {
  const rows = await db
    .selectDistinct({ section: schema.students.section })
    .from(schema.students)
    .where(and(eq(schema.students.status, "active"), eq(schema.students.classLevel, classLevel)))
    .orderBy(schema.students.section);
  return rows.map((r) => r.section);
}
