import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export type FeeStatus = "paid" | "partial" | "due";

export type StudentRow = {
  id: string;
  code: string;
  roll: number | null;
  name: string;
  classLevel: number;
  section: string;
  guardianPhone: string | null;
  /** Percent of recorded days present or late; null when nothing is recorded. */
  attendance: number | null;
  fee: FeeStatus | null;
  createdAt: string;
};

const feeStatus = (amount: number, paid: number): FeeStatus | null =>
  amount === 0 ? null : paid >= amount ? "paid" : paid > 0 ? "partial" : "due";

export async function listStudents(schoolId: string): Promise<StudentRow[]> {
  const s = schema.students;
  const fees = db
    .select({
      studentId: schema.feeInvoices.studentId,
      amount: sql<number>`sum(${schema.feeInvoices.amount})::int`.as("amount"),
      paid: sql<number>`sum(${schema.feeInvoices.paidAmount})::int`.as("paid"),
    })
    .from(schema.feeInvoices)
    .where(eq(schema.feeInvoices.schoolId, schoolId))
    .groupBy(schema.feeInvoices.studentId)
    .as("fees");
  const att = db
    .select({
      studentId: schema.attendance.studentId,
      total: sql<number>`count(*)::int`.as("total"),
      present: sql<number>`count(*) filter (where ${schema.attendance.status} in ('present','late'))::int`.as("present"),
    })
    .from(schema.attendance)
    .where(eq(schema.attendance.schoolId, schoolId))
    .groupBy(schema.attendance.studentId)
    .as("att");

  const rows = await db
    .select({ s, amount: fees.amount, paid: fees.paid, total: att.total, present: att.present })
    .from(s)
    .leftJoin(fees, eq(fees.studentId, s.id))
    .leftJoin(att, eq(att.studentId, s.id))
    .where(and(eq(s.schoolId, schoolId), eq(s.status, "active")))
    .orderBy(asc(s.classLevel), asc(s.section), asc(s.roll));

  return rows.map((r) => ({
    id: r.s.id,
    code: r.s.studentCode,
    roll: r.s.roll,
    name: r.s.name,
    classLevel: r.s.classLevel,
    section: r.s.section,
    guardianPhone: r.s.guardianPhone,
    attendance: r.total ? Math.round((r.present! / r.total) * 100) : null,
    fee: feeStatus(r.amount ?? 0, r.paid ?? 0),
    createdAt: r.s.createdAt.toISOString(),
  }));
}

export async function getStudent(schoolId: string, code: string) {
  const [student] = await db
    .select()
    .from(schema.students)
    .where(and(eq(schema.students.schoolId, schoolId), eq(schema.students.studentCode, code)))
    .limit(1);
  if (!student) return null;
  const [invoices, [att]] = await Promise.all([
    db.select().from(schema.feeInvoices).where(eq(schema.feeInvoices.studentId, student.id)).orderBy(desc(schema.feeInvoices.createdAt)),
    db
      .select({
        total: sql<number>`count(*)::int`,
        present: sql<number>`count(*) filter (where ${schema.attendance.status} in ('present','late'))::int`,
      })
      .from(schema.attendance)
      .where(eq(schema.attendance.studentId, student.id)),
  ]);
  const amount = invoices.reduce((a, i) => a + i.amount, 0);
  const paid = invoices.reduce((a, i) => a + i.paidAmount, 0);
  return {
    student,
    invoices,
    due: Math.max(0, amount - paid),
    fee: feeStatus(amount, paid),
    attendance: att?.total ? Math.round((att.present / att.total) * 100) : null,
  };
}
