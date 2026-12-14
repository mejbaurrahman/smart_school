import "server-only";
import { and, asc, eq, ne, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { subjectsFor } from "./exams";

const rs = schema.routineSlots;

export async function routineSections(classLevel: number) {
  const [fromStudents, fromRoutine] = await Promise.all([
    db.selectDistinct({ s: schema.students.section }).from(schema.students).where(eq(schema.students.classLevel, classLevel)),
    db.selectDistinct({ s: rs.section }).from(rs).where(eq(rs.classLevel, classLevel)),
  ]);
  return [...new Set([...fromStudents, ...fromRoutine].map((r) => r.s))].sort((a, b) => a.localeCompare(b, "bn"));
}

/** A class's weekly grid, with where each teacher is busy in other classes (for clash checks). */
export async function routineFor(classLevel: number, section: string) {
  const [subjects, teachers, slots, others] = await Promise.all([
    subjectsFor(classLevel),
    db
      .select({ id: schema.staff.id, name: schema.staff.name, subject: schema.staff.subject })
      .from(schema.staff)
      .where(and(eq(schema.staff.active, true), eq(schema.staff.kind, "teacher")))
      .orderBy(asc(schema.staff.sortOrder)),
    db.select().from(rs).where(and(eq(rs.classLevel, classLevel), eq(rs.section, section))),
    db
      .select({ day: rs.day, period: rs.period, staffId: rs.staffId, classLevel: rs.classLevel, section: rs.section })
      .from(rs)
      .where(or(ne(rs.classLevel, classLevel), ne(rs.section, section))),
  ]);
  return {
    subjects: subjects.map((s) => ({ id: s.id, name: s.name, color: s.color })),
    teachers,
    slots: slots.map((s) => ({ day: s.day, period: s.period, subjectId: s.subjectId, staffId: s.staffId })),
    busy: others.filter((o) => o.staffId),
  };
}

/** One class's routine for a weekday (parent app). */
export function dayRoutine(classLevel: number, section: string, day: number) {
  return db
    .select({ period: rs.period, subject: schema.subjects.name, color: schema.subjects.color, teacher: schema.staff.name, room: rs.room })
    .from(rs)
    .innerJoin(schema.subjects, eq(schema.subjects.id, rs.subjectId))
    .leftJoin(schema.staff, eq(schema.staff.id, rs.staffId))
    .where(and(eq(rs.classLevel, classLevel), eq(rs.section, section), eq(rs.day, day)))
    .orderBy(asc(rs.period));
}

/** A teacher's classes on a weekday (teacher app). */
export function teacherDay(staffId: string, day: number) {
  return db
    .select({ period: rs.period, classLevel: rs.classLevel, section: rs.section, subject: schema.subjects.name, room: rs.room })
    .from(rs)
    .innerJoin(schema.subjects, eq(schema.subjects.id, rs.subjectId))
    .where(and(eq(rs.staffId, staffId), eq(rs.day, day)))
    .orderBy(asc(rs.period));
}
