import "server-only";
import { and, asc, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { todayISO } from "@/lib/dates";

export type Exam = typeof schema.exams.$inferSelect;

export function listExams() {
  return db.select().from(schema.exams).orderBy(desc(schema.exams.year), desc(schema.exams.startsOn), desc(schema.exams.createdAt));
}

/** The exam to show by default: the next/ongoing one, else the latest. */
export async function currentExam(exams?: Exam[]) {
  const list = exams ?? (await listExams());
  const today = todayISO();
  return list.find((e) => !e.endsOn || e.endsOn >= today) ?? list[0] ?? null;
}

export function examSchedule(examId: string) {
  return db.select().from(schema.examSchedule).where(eq(schema.examSchedule.examId, examId)).orderBy(asc(schema.examSchedule.day), asc(schema.examSchedule.startTime));
}

export function examRooms(examId: string) {
  return db.select().from(schema.examRooms).where(eq(schema.examRooms.examId, examId)).orderBy(asc(schema.examRooms.sortOrder), asc(schema.examRooms.name));
}

type Sched = { classFrom: number; classTo: number };

/** Active students in the classes the exam routine covers. */
export async function examinees(schedule: Sched[]) {
  if (schedule.length === 0) return [];
  const lo = Math.min(...schedule.map((s) => s.classFrom));
  const hi = Math.max(...schedule.map((s) => s.classTo));
  const rows = await db
    .select()
    .from(schema.students)
    .where(and(eq(schema.students.status, "active"), gte(schema.students.classLevel, lo), lte(schema.students.classLevel, hi)))
    .orderBy(asc(schema.students.classLevel), asc(schema.students.section), asc(schema.students.roll));
  return rows.filter((st) => schedule.some((s) => st.classLevel >= s.classFrom && st.classLevel <= s.classTo));
}

export type Seat = { studentId: string; classLevel: number; n: number };

/**
 * Seat students room by room, alternating two classes so neighbours are never classmates.
 * Returns each room's seats and a lookup of student → room and bench (two seats per bench).
 */
export function seatPlan(rooms: { id: string; name: string; capacity: number }[], students: { id: string; classLevel: number }[]) {
  const queues = new Map<number, string[]>();
  for (const s of students) queues.set(s.classLevel, [...(queues.get(s.classLevel) ?? []), s.id]);
  const counters = new Map<number, number>();
  const byStudent = new Map<string, { room: string; seat: number; bench: number }>();
  const plan = rooms.map((room) => {
    const seats: Seat[] = [];
    const pick = () => [...queues.entries()].filter(([, q]) => q.length).sort((a, b) => b[1].length - a[1].length || a[0] - b[0]).slice(0, 2).map(([c]) => c);
    let pair = pick();
    for (let i = 0; i < room.capacity; i++) {
      if (pair.some((c) => !queues.get(c)?.length)) pair = pick();
      if (pair.length === 0) break;
      const cls = pair[i % pair.length];
      const id = queues.get(cls)!.shift()!;
      const n = (counters.get(cls) ?? 0) + 1;
      counters.set(cls, n);
      seats.push({ studentId: id, classLevel: cls, n });
      byStudent.set(id, { room: room.name, seat: i + 1, bench: Math.floor(i / 2) + 1 });
    }
    return { ...room, seats };
  });
  const unseated = [...queues.values()].reduce((a, q) => a + q.length, 0);
  return { plan, byStudent, unseated };
}

/** Students with any unpaid bill. */
export async function studentsWithDues(ids: string[]) {
  if (ids.length === 0) return new Set<string>();
  const rows = await db
    .selectDistinct({ id: schema.feeInvoices.studentId })
    .from(schema.feeInvoices)
    .where(and(inArray(schema.feeInvoices.studentId, ids), sql`${schema.feeInvoices.amount} > ${schema.feeInvoices.paidAmount}`));
  return new Set(rows.map((r) => r.id));
}

/** For one class: how many students have marks in each subject of the exam. */
export async function marksProgress(examId: string, classLevel: number, subjects: string[]) {
  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(schema.students).where(and(eq(schema.students.classLevel, classLevel), eq(schema.students.status, "active"))),
    db
      .select({ subject: schema.marks.subject, n: sql<number>`count(*)::int` })
      .from(schema.marks)
      .innerJoin(schema.students, eq(schema.students.id, schema.marks.studentId))
      .where(and(eq(schema.marks.examId, examId), eq(schema.students.classLevel, classLevel)))
      .groupBy(schema.marks.subject),
  ]);
  return subjects.map((s) => {
    const n = rows.find((r) => r.subject === s)?.n ?? 0;
    return { subject: s, done: n, total, pct: total ? Math.round((n / total) * 100) : 0 };
  });
}

/** Subjects for a class from the subjects table. */
export function subjectsFor(classLevel: number) {
  return db
    .select()
    .from(schema.subjects)
    .where(and(lte(schema.subjects.classFrom, classLevel), gte(schema.subjects.classTo, classLevel)))
    .orderBy(asc(schema.subjects.sortOrder), asc(schema.subjects.name));
}

/** Everything needed to print admit cards for an exam. */
export async function admitData(exam: Exam) {
  const [schedule, rooms] = await Promise.all([examSchedule(exam.id), examRooms(exam.id)]);
  const students = await examinees(schedule);
  const [dues, seats] = await Promise.all([studentsWithDues(students.map((s) => s.id)), Promise.resolve(seatPlan(rooms, students))]);
  return {
    schedule,
    students: students.map((s) => ({
      ...s,
      blocked: exam.holdAdmitOnDues && dues.has(s.id),
      due: dues.has(s.id),
      seat: seats.byStudent.get(s.id) ?? null,
      admitNo: `ADM-${String(exam.year).slice(2)}-${String(s.classLevel).padStart(2, "0")}${String(s.roll ?? 0).padStart(3, "0")}${s.section === "ক" ? "" : `-${s.section}`}`,
    })),
  };
}

export type AdmitStudent = Awaited<ReturnType<typeof admitData>>["students"][number];
