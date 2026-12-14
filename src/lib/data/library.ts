import "server-only";
import { asc, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { todayISO } from "@/lib/dates";

export const FINE_PER_DAY = 2;

export async function libraryOverview() {
  const today = todayISO();
  const month = `${today.slice(0, 7)}-01`;
  const bl = schema.bookLoans;
  const [[books], cats, loans, [fines]] = await Promise.all([
    db.select({ copies: sql<number>`coalesce(sum(${schema.books.copies}),0)::int`, titles: sql<number>`count(*)::int` }).from(schema.books),
    db
      .select({ category: schema.books.category, copies: sql<number>`sum(${schema.books.copies})::int` })
      .from(schema.books)
      .groupBy(schema.books.category)
      .orderBy(desc(sql`sum(${schema.books.copies})`)),
    db
      .select({
        id: bl.id,
        issuedOn: bl.issuedOn,
        dueOn: bl.dueOn,
        book: schema.books.title,
        author: schema.books.author,
        code: schema.books.code,
        student: schema.students.name,
        classLevel: schema.students.classLevel,
      })
      .from(bl)
      .innerJoin(schema.books, eq(schema.books.id, bl.bookId))
      .innerJoin(schema.students, eq(schema.students.id, bl.studentId))
      .where(isNull(bl.returnedOn))
      .orderBy(asc(bl.dueOn)),
    db.select({ sum: sql<number>`coalesce(sum(${bl.fine}),0)::int` }).from(bl).where(gte(bl.returnedOn, month)),
  ]);
  return { today, books, cats, loans, overdue: loans.filter((l) => l.dueOn < today).length, fines: fines.sum };
}

/** Whole days late (0 if on time). */
export function daysLate(dueOn: string, on: string) {
  return Math.max(0, Math.round((Date.parse(on) - Date.parse(dueOn)) / 864e5));
}
