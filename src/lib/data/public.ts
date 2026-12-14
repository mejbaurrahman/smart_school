import "server-only";
import { and, asc, desc, eq, lte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";

const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

/** Latest notices for a school's website, pinned ones first. */
export async function latestNotices(limit = 4) {
  const rows = await db
    .select()
    .from(schema.notices)
    .where(and(lte(schema.notices.publishedAt, new Date()), sql`${schema.notices.channels} ? 'website'`))
    .orderBy(desc(schema.notices.pinned), desc(schema.notices.publishedAt))
    .limit(limit);
  return rows.map((n) => {
    const [y, m, d] = n.publishedAt.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }).split("-").map(Number);
    return { id: n.id, title: n.title, tag: n.category ?? "", day: toBn(String(d).padStart(2, "0")), month: BN_MONTHS[m - 1], year: y };
  });
}

export async function committee() {
  return db
    .select()
    .from(schema.committeeMembers)
    .orderBy(asc(schema.committeeMembers.sortOrder));
}

/** Teachers shown on the website (active, teachers only). */
export async function teacherDirectory() {
  return db
    .select({
      id: schema.staff.id,
      name: schema.staff.name,
      designation: schema.staff.designation,
      subject: schema.staff.subject,
      department: schema.staff.department,
      qualification: schema.staff.qualification,
    })
    .from(schema.staff)
    .where(and(eq(schema.staff.active, true), eq(schema.staff.kind, "teacher")))
    .orderBy(asc(schema.staff.sortOrder), asc(schema.staff.name));
}

/** Subjects per class (index 0 = class 1) for the website's class picker. */
export async function subjectNames(): Promise<string[][]> {
  const rows = await db.select().from(schema.subjects).orderBy(asc(schema.subjects.sortOrder), asc(schema.subjects.name));
  return Array.from({ length: 10 }, (_, i) => rows.filter((s) => i + 1 >= s.classFrom && i + 1 <= s.classTo).map((s) => s.name));
}
