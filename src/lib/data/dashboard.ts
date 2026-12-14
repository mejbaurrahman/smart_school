import "server-only";
import { and, asc, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { monthStart, todayISO } from "@/lib/dates";

const st = schema.students;
const at = schema.attendance;
const inv = schema.feeInvoices;
const pay = schema.feePayments;
const dueExpr = sql<number>`(${inv.amount} - ${inv.paidAmount})`;

export async function dashboard() {
  const today = todayISO();
  const year = today.slice(0, 4);
  const dayStart = new Date(`${today}T00:00:00+06:00`);
  const dayEnd = new Date(dayStart.getTime() + 864e5);
  const [[students], [newThisYear], byClass, [collected], [due], payments, pending, events, [admissions], [complaints]] = await Promise.all([
    db.select({ n: count() }).from(st).where(eq(st.status, "active")),
    db.select({ n: count() }).from(st).where(and(eq(st.status, "active"), gte(st.createdAt, new Date(`${year}-01-01T00:00:00+06:00`)))),
    db
      .select({
        classLevel: st.classLevel,
        total: sql<number>`count(*)::int`,
        marked: sql<number>`count(${at.id})::int`,
        present: sql<number>`count(*) filter (where ${at.status} in ('present','late'))::int`,
      })
      .from(st)
      .leftJoin(at, and(eq(at.studentId, st.id), eq(at.day, today)))
      .where(eq(st.status, "active"))
      .groupBy(st.classLevel),
    db.select({ sum: sql<number>`coalesce(sum(${pay.amount}),0)::int` }).from(pay).where(gte(pay.paidAt, monthStart())),
    db
      .select({ sum: sql<number>`coalesce(sum(${dueExpr}),0)::int`, students: sql<number>`count(distinct ${inv.studentId})::int` })
      .from(inv)
      .where(sql`${dueExpr} > 0`),
    db
      .select({ name: st.name, classLevel: st.classLevel, method: pay.method, amount: pay.amount, at: pay.paidAt })
      .from(pay)
      .innerJoin(st, eq(st.id, pay.studentId))
      .orderBy(desc(pay.paidAt))
      .limit(5),
    db
      .select({ name: st.name, classLevel: st.classLevel, method: schema.paymentRequests.method, amount: schema.paymentRequests.amount })
      .from(schema.paymentRequests)
      .innerJoin(st, eq(st.id, schema.paymentRequests.studentId))
      .where(eq(schema.paymentRequests.status, "pending"))
      .limit(5),
    db
      .select()
      .from(schema.events)
      .where(and(gte(schema.events.startsAt, dayStart), lt(schema.events.startsAt, dayEnd)))
      .orderBy(asc(schema.events.startsAt)),
    db.select({ n: count() }).from(schema.admissionApplications).where(eq(schema.admissionApplications.status, "new")),
    db.select({ n: count() }).from(schema.complaints).where(eq(schema.complaints.status, "new")),
  ]);
  const marked = byClass.reduce((a, r) => a + r.marked, 0);
  const present = byClass.reduce((a, r) => a + r.present, 0);
  return {
    today,
    students: students.n,
    newThisYear: newThisYear.n,
    attendance: { marked, present, pct: marked ? (present / marked) * 100 : null },
    byClass: Array.from({ length: 10 }, (_, i) => {
      const r = byClass.find((c) => c.classLevel === i + 1);
      return r && r.marked ? Math.round((r.present / r.marked) * 100) : null;
    }),
    collected: collected.sum,
    due,
    payments,
    pending,
    events,
    newAdmissions: admissions.n,
    newComplaints: complaints.n,
  };
}
