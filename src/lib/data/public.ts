import "server-only";
import { and, asc, desc, lte, sql } from "drizzle-orm";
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
