import "server-only";
import { and, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { CLASS_LABELS } from "@/components/home/data";

export type Audience = { key: string; label: string; count: number };

/** Notice audiences with how many people each reaches, from current records. */
export async function noticeAudiences(): Promise<Audience[]> {
  const st = schema.students;
  const [[guardians], [teachers], byClass, [dues]] = await Promise.all([
    db.select({ n: count() }).from(st).where(and(eq(st.status, "active"), isNotNull(st.guardianPhone))),
    db.select({ n: count() }).from(schema.staff).where(and(eq(schema.staff.active, true), eq(schema.staff.kind, "teacher"))),
    db.select({ cls: st.classLevel, n: count() }).from(st).where(eq(st.status, "active")).groupBy(st.classLevel).orderBy(st.classLevel),
    db
      .select({ n: sql<number>`count(distinct ${schema.feeInvoices.studentId})::int` })
      .from(schema.feeInvoices)
      .where(sql`${schema.feeInvoices.paidAmount} < ${schema.feeInvoices.amount}`),
  ]);
  return [
    { key: "all", label: "সবাই", count: guardians.n + teachers.n },
    { key: "guardians", label: "সব অভিভাবক", count: guardians.n },
    { key: "teachers", label: "সব শিক্ষক", count: teachers.n },
    { key: "dues", label: "বকেয়া ফি অভিভাবক", count: dues.n },
    ...byClass.map((c) => ({ key: `class:${c.cls}`, label: `${CLASS_LABELS[c.cls - 1] ?? c.cls} শ্রেণি`, count: c.n })),
  ];
}

export async function recentNotices(limit = 8) {
  return db.select().from(schema.notices).orderBy(desc(schema.notices.publishedAt)).limit(limit);
}
