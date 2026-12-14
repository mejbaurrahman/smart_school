import "server-only";
import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { monthStart } from "@/lib/dates";

const inv = schema.feeInvoices;
const pay = schema.feePayments;
const dueExpr = sql<number>`(${inv.amount} - ${inv.paidAmount})`;

export async function feeOverview() {
  const since = monthStart();
  const [[collected], [due], methods, rates, dues] = await Promise.all([
    db.select({ sum: sql<number>`coalesce(sum(${pay.amount}),0)::int`, n: sql<number>`count(*)::int` }).from(pay).where(gte(pay.paidAt, since)),
    db
      .select({ sum: sql<number>`coalesce(sum(${dueExpr}),0)::int`, students: sql<number>`count(distinct ${inv.studentId})::int` })
      .from(inv)
      .where(sql`${dueExpr} > 0`),
    db
      .select({ method: pay.method, sum: sql<number>`sum(${pay.amount})::int` })
      .from(pay)
      .where(gte(pay.paidAt, since))
      .groupBy(pay.method)
      .orderBy(desc(sql`sum(${pay.amount})`)),
    db.select().from(schema.feeRates).orderBy(asc(schema.feeRates.sortOrder), asc(schema.feeRates.classFrom)),
    db
      .select({
        code: schema.students.studentCode,
        name: schema.students.name,
        classLevel: schema.students.classLevel,
        section: schema.students.section,
        due: sql<number>`sum(${dueExpr})::int`,
        oldest: sql<string | null>`min(${inv.dueDate})`,
        bills: sql<number>`count(*)::int`,
      })
      .from(inv)
      .innerJoin(schema.students, eq(schema.students.id, inv.studentId))
      .where(sql`${dueExpr} > 0`)
      .groupBy(schema.students.id)
      .orderBy(desc(sql`sum(${dueExpr})`))
      .limit(20),
  ]);
  return { collected, due, methods, rates, dues };
}

type Executor = Pick<typeof db, "select">;

/** A student's unpaid invoices, oldest first. Pass `tx` to read inside a transaction. */
export async function unpaidInvoices(studentId: string, ex: Executor = db) {
  return ex
    .select()
    .from(inv)
    .where(and(eq(inv.studentId, studentId), sql`${dueExpr} > 0`))
    .orderBy(asc(sql`coalesce(${inv.dueDate}, ${inv.createdAt}::date)`), asc(inv.createdAt));
}
