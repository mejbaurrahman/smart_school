import "server-only";
import { and, asc, desc, eq, gte, inArray, lt, lte, or, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db, schema } from "@/db";
import { requireRole, type SessionUser } from "@/lib/auth/session";
import { todayISO } from "@/lib/dates";

export const CHILD_COOKIE = "ss_child";
export type Child = typeof schema.students.$inferSelect;

/** The guardian's children: linked to the account, or registered with the account's mobile number. */
export async function childrenOf(user: SessionUser): Promise<Child[]> {
  const s = schema.students;
  const match = user.phone ? or(eq(s.guardianUserId, user.id), eq(s.guardianPhone, user.phone)) : eq(s.guardianUserId, user.id);
  return db.select().from(s).where(and(match, eq(s.status, "active"))).orderBy(desc(s.classLevel), asc(s.name));
}

/** Signed-in guardian, all their children and the one currently chosen (remembered in a cookie). */
export const guardianContext = cache(async (next = "/app") => {
  const user = await requireRole(["guardian"], next);
  const children = await childrenOf(user);
  const chosen = (await cookies()).get(CHILD_COOKIE)?.value;
  const child = children.find((c) => c.id === chosen) ?? children[0] ?? null;
  return { user, children, child };
});

/** A month of one student's attendance, keyed by YYYY-MM-DD. */
export async function monthAttendance(studentId: string, ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const rows = await db
    .select()
    .from(schema.attendance)
    .where(and(eq(schema.attendance.studentId, studentId), gte(schema.attendance.day, `${ym}-01`), lt(schema.attendance.day, next)));
  return new Map(rows.map((r) => [r.day, r]));
}

export async function todayAttendance(studentId: string) {
  const [row] = await db
    .select()
    .from(schema.attendance)
    .where(and(eq(schema.attendance.studentId, studentId), eq(schema.attendance.day, todayISO())));
  return row ?? null;
}

/** Unpaid bills for one student, oldest first. */
export function openBills(studentId: string) {
  const f = schema.feeInvoices;
  return db
    .select()
    .from(f)
    .where(and(eq(f.studentId, studentId), sql`${f.amount} > ${f.paidAmount}`))
    .orderBy(asc(f.dueDate), asc(f.createdAt));
}

export function recentPayments(studentId: string) {
  return db.select().from(schema.feePayments).where(eq(schema.feePayments.studentId, studentId)).orderBy(desc(schema.feePayments.paidAt)).limit(5);
}

export function paymentRequestsOf(studentId: string) {
  return db
    .select()
    .from(schema.paymentRequests)
    .where(eq(schema.paymentRequests.studentId, studentId))
    .orderBy(desc(schema.paymentRequests.createdAt))
    .limit(5);
}

/** Homework for the child's class still open (or set in the last 3 days). */
export function openHomework(classLevel: number, section: string) {
  const h = schema.homework;
  const since = new Date(Date.now() - 3 * 86400_000);
  return db
    .select()
    .from(h)
    .where(and(eq(h.classLevel, classLevel), eq(h.section, section), or(gte(h.dueAt, new Date()), gte(h.createdAt, since))))
    .orderBy(asc(h.dueAt))
    .limit(5);
}

/** Notices meant for guardians of this class (or everyone). */
export function guardianNotices(classLevel: number, limit = 3) {
  const n = schema.notices;
  return db
    .select()
    .from(n)
    .where(and(inArray(n.audience, ["all", "guardians", `class:${classLevel}`]), lte(n.publishedAt, new Date())))
    .orderBy(desc(n.pinned), desc(n.publishedAt))
    .limit(limit);
}
