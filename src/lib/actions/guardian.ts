"use server";

import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";
import { formatTaka } from "@/lib/bn";
import { parseNumber } from "@/lib/dates";
import { CHILD_COOKIE, childrenOf } from "@/lib/data/guardian";
import { MOBILE_METHODS } from "@/lib/fees-shared";
import { tooMany } from "@/lib/limits";
import { normalizePhone } from "@/lib/phone";

/** Parent app: remember which child is being viewed. */
export async function chooseChild(form: FormData) {
  const user = await requireRole(["guardian"]);
  const id = String(form.get("child") ?? "");
  const kids = await childrenOf(user);
  if (!kids.some((k) => k.id === id)) return;
  (await cookies()).set(CHILD_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/app", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/app", "layout");
}

export type PayRequestState = { error?: string; ok?: string };

const codeOf = (s: string) => s.trim().toUpperCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

async function dueOf(studentId: string) {
  const [{ due }] = await db
    .select({ due: sql<number>`coalesce(sum(${schema.feeInvoices.amount} - ${schema.feeInvoices.paidAmount}),0)::int` })
    .from(schema.feeInvoices)
    .where(and(eq(schema.feeInvoices.studentId, studentId), sql`${schema.feeInvoices.amount} > ${schema.feeInvoices.paidAmount}`));
  return due;
}

/** Shared checks for a reported mobile-banking payment, then saved for the office to verify. */
async function saveRequest(studentId: string, form: FormData): Promise<PayRequestState> {
  const method = String(form.get("method") ?? "");
  const trxId = String(form.get("trxId") ?? "").trim().toUpperCase();
  const amount = parseNumber(String(form.get("amount") ?? ""));
  const payerPhone = normalizePhone(form.get("payerPhone"));
  if (!(MOBILE_METHODS as readonly string[]).includes(method)) return { error: "পেমেন্ট মাধ্যম বেছে নিন।" };
  if (!Number.isInteger(amount) || amount <= 0) return { error: "সঠিক টাকার পরিমাণ লিখুন।" };
  if (!/^[A-Z0-9]{6,20}$/.test(trxId)) return { error: "ট্রানজেকশন আইডি সঠিক নয় (৬–২০টি ইংরেজি অক্ষর/সংখ্যা)।" };
  if (!payerPhone) return { error: "যে নম্বর থেকে টাকা পাঠিয়েছেন সেটি লিখুন।" };

  const due = await dueOf(studentId);
  if (amount > due) return { error: `বকেয়ার (${formatTaka(due)}) চেয়ে বেশি জমা দেওয়া যাবে না।` };
  const [dup] = await db.select({ id: schema.paymentRequests.id }).from(schema.paymentRequests).where(eq(schema.paymentRequests.trxId, trxId));
  if (dup) return { error: "এই ট্রানজেকশন আইডি আগেই জমা দেওয়া হয়েছে।" };

  await db.insert(schema.paymentRequests).values({ studentId, amount, method, trxId, payerPhone });
  revalidatePath("/admin/fees");
  revalidatePath("/admin");
  revalidatePath("/app/fee");
  return { ok: `${formatTaka(amount)} (${method}, TrxID ${trxId}) জমা হয়েছে। স্কুল অফিস যাচাই করলে রসিদ তৈরি হবে।` };
}

/** Parent app: report a payment for one of your own children. */
export async function requestPaymentApp(_prev: PayRequestState, form: FormData): Promise<PayRequestState> {
  const user = await requireRole(["guardian"]);
  const id = String(form.get("studentId") ?? "");
  if (!(await childrenOf(user)).some((k) => k.id === id)) return { error: "শিক্ষার্থী পাওয়া যায়নি।" };
  return saveRequest(id, form);
}

export type PublicDue = {
  code: string;
  phone: string;
  name: string;
  classLevel: number;
  section: string;
  roll: number | null;
  bills: { title: string; due: number; dueDate: string | null }[];
  pending: number;
};
export type PublicFeeState = { error?: string; student?: PublicDue; ok?: string };

/** Public fee page: student ID + the guardian mobile on record must both match. */
async function findPublic(form: FormData) {
  const code = codeOf(String(form.get("code") ?? ""));
  const phone = normalizePhone(form.get("phone"));
  if (!code || !phone) return { error: "শিক্ষার্থী আইডি ও অভিভাবকের মোবাইল নম্বর দিন।" } as const;
  if (tooMany(`fee:${code}`, 15)) return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" } as const;
  const [st] = await db
    .select()
    .from(schema.students)
    .where(and(eq(schema.students.studentCode, code), eq(schema.students.guardianPhone, phone), eq(schema.students.status, "active")));
  if (!st) return { error: "এই আইডি ও মোবাইল নম্বরে কোনো শিক্ষার্থী পাওয়া যায়নি।" } as const;
  return { st, code, phone } as const;
}

export async function publicFeeLookup(_prev: PublicFeeState, form: FormData): Promise<PublicFeeState> {
  const found = await findPublic(form);
  if ("error" in found) return { error: found.error };
  const { st, code, phone } = found;
  const f = schema.feeInvoices;
  const [bills, [{ n }]] = await Promise.all([
    db.select().from(f).where(and(eq(f.studentId, st.id), sql`${f.amount} > ${f.paidAmount}`)).orderBy(f.dueDate),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(schema.paymentRequests)
      .where(and(eq(schema.paymentRequests.studentId, st.id), eq(schema.paymentRequests.status, "pending"))),
  ]);
  return {
    student: {
      code,
      phone,
      name: st.name,
      classLevel: st.classLevel,
      section: st.section,
      roll: st.roll,
      bills: bills.map((b) => ({ title: b.title, due: b.amount - b.paidAmount, dueDate: b.dueDate })),
      pending: n,
    },
  };
}

export async function requestPaymentPublic(_prev: PublicFeeState, form: FormData): Promise<PublicFeeState> {
  const found = await findPublic(form);
  if ("error" in found) return { error: found.error };
  const r = await saveRequest(found.st.id, form);
  return r.error ? { error: r.error } : { ok: r.ok };
}
