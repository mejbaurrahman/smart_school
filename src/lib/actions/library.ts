"use server";

import { and, count, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { parseNumber, todayISO } from "@/lib/dates";
import { daysLate, FINE_PER_DAY } from "@/lib/data/library";
import { logAction, requireStaff } from "./guard";

export type LibState = { ok?: string; error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const latin = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).toUpperCase();

export async function issueBook(_prev: LibState, form: FormData): Promise<LibState> {
  const me = await requireStaff();
  const studentCode = latin(str(form, "studentCode"));
  const bookCode = latin(str(form, "bookCode"));
  const dueOn = str(form, "dueOn");
  const [student] = await db.select().from(schema.students).where(eq(schema.students.studentCode, studentCode));
  if (!student) return { error: `শিক্ষার্থী ${studentCode || "—"} পাওয়া যায়নি।` };
  const [book] = await db.select().from(schema.books).where(eq(schema.books.code, bookCode));
  if (!book) return { error: `বই ${bookCode || "—"} পাওয়া যায়নি।` };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn) || dueOn < todayISO()) return { error: "ফেরতের তারিখ আজ বা পরের কোনো দিন দিন।" };
  const [{ n }] = await db
    .select({ n: count() })
    .from(schema.bookLoans)
    .where(and(eq(schema.bookLoans.bookId, book.id), isNull(schema.bookLoans.returnedOn)));
  if (n >= book.copies) return { error: `“${book.title}”-এর সব কপি এখন ইস্যু করা আছে।` };
  const [row] = await db.insert(schema.bookLoans).values({ bookId: book.id, studentId: student.id, issuedOn: todayISO(), dueOn }).returning();
  await logAction(me.id, "create", "book_loans", row.id, { bookCode, studentCode });
  revalidatePath("/admin/library");
  return { ok: `“${book.title}” ইস্যু হয়েছে — ${student.name}` };
}

export async function returnBook(loanId: string) {
  const me = await requireStaff();
  const [loan] = await db.select().from(schema.bookLoans).where(eq(schema.bookLoans.id, loanId));
  if (!loan || loan.returnedOn) return;
  const today = todayISO();
  const fine = daysLate(loan.dueOn, today) * FINE_PER_DAY;
  await db.update(schema.bookLoans).set({ returnedOn: today, fine }).where(eq(schema.bookLoans.id, loanId));
  await logAction(me.id, "return", "book_loans", loanId, { fine });
  revalidatePath("/admin/library");
}

export async function addBook(_prev: LibState, form: FormData): Promise<LibState> {
  const me = await requireStaff();
  const title = str(form, "title");
  const copies = parseNumber(str(form, "copies") || "1");
  if (!title) return { error: "বইয়ের নাম দিন।" };
  if (!Number.isInteger(copies) || copies < 1) return { error: "কপি সংখ্যা সঠিক নয়।" };
  let code = latin(str(form, "code"));
  if (!code) {
    const [row] = await db
      .select({ max: sql<string | null>`max(${schema.books.code})` })
      .from(schema.books)
      .where(sql`${schema.books.code} ~ '^BK-[0-9]+$'`);
    code = `BK-${String(row?.max ? Number(row.max.slice(3)) + 1 : 1).padStart(6, "0")}`;
  }
  const [dup] = await db.select({ id: schema.books.id }).from(schema.books).where(eq(schema.books.code, code));
  if (dup) return { error: `বারকোড ${code} আগেই আছে।` };
  const [row] = await db
    .insert(schema.books)
    .values({ code, title, author: str(form, "author") || null, category: str(form, "category") || "অন্যান্য", copies })
    .returning();
  await logAction(me.id, "create", "books", row.id, { code, title });
  revalidatePath("/admin/library");
  return { ok: `যোগ হয়েছে — বারকোড ${code}` };
}
