"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";
import { parseNumber } from "@/lib/dates";
import { unpaidInvoices } from "@/lib/data/fees";
import { applyPayment } from "@/lib/fees-core";
import { PAYMENT_METHODS } from "@/lib/fees-shared";
import { logAction, requireStaff } from "./guard";


export type StudentDue = { code: string; name: string; classLevel: number; section: string; due: number; bills: { title: string; due: number }[] };
export type LookupState = { error?: string; student?: StudentDue };

async function dueFor(code: string): Promise<StudentDue | null> {
  const [st] = await db.select().from(schema.students).where(eq(schema.students.studentCode, code)).limit(1);
  if (!st) return null;
  const bills = await unpaidInvoices(st.id);
  return {
    code: st.studentCode,
    name: st.name,
    classLevel: st.classLevel,
    section: st.section,
    due: bills.reduce((a, b) => a + b.amount - b.paidAmount, 0),
    bills: bills.map((b) => ({ title: b.title, due: b.amount - b.paidAmount })),
  };
}

const normCode = (s: string) => s.trim().toUpperCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

export async function lookupStudent(_prev: LookupState, form: FormData): Promise<LookupState> {
  await requireStaff();
  const code = normCode(String(form.get("code") ?? ""));
  if (!code) return { error: "শিক্ষার্থী আইডি দিন।" };
  const student = await dueFor(code);
  return student ? { student } : { error: `আইডি ${code} পাওয়া যায়নি।` };
}

export type PaymentState = { error?: string; receipt?: { no: string; amount: number; method: string; name: string; code: string; remaining: number; at: string } };

export async function receivePayment(_prev: PaymentState, form: FormData): Promise<PaymentState> {
  const user = await requireStaff();
  const code = normCode(String(form.get("code") ?? ""));
  const amount = parseNumber(String(form.get("amount") ?? ""));
  const method = String(form.get("method") ?? "");
  if (!PAYMENT_METHODS.includes(method as (typeof PAYMENT_METHODS)[number])) return { error: "পেমেন্ট মাধ্যম বেছে নিন।" };
  if (!Number.isInteger(amount) || amount <= 0) return { error: "সঠিক পরিমাণ দিন (পূর্ণ টাকা)।" };

  const [st] = await db.select().from(schema.students).where(eq(schema.students.studentCode, code)).limit(1);
  if (!st) return { error: "শিক্ষার্থী পাওয়া যায়নি।" };

  const result = await db.transaction((tx) => applyPayment(tx, st.id, amount, method, user.id));
  if ("error" in result) return { error: result.error };

  await logAction(user.id, "create", "fee_payments", result.receiptNo, { student: code, amount, method });
  revalidatePath("/admin/fees");
  return {
    receipt: { no: result.receiptNo, amount, method, name: st.name, code, remaining: result.remaining, at: result.paidAt.toISOString() },
  };
}

export type BillState = { error?: string; ok?: string };

/** Raise one invoice for every active student in a class (or the whole school). */
export async function createBills(_prev: BillState, form: FormData): Promise<BillState> {
  const user = await requireStaff();
  const cls = String(form.get("classLevel") ?? "");
  const section = String(form.get("section") ?? "").trim();
  const title = String(form.get("title") ?? "").trim();
  const amount = parseNumber(String(form.get("amount") ?? ""));
  const dueDate = String(form.get("dueDate") ?? "").trim() || null;
  if (!title) return { error: "বিলের নাম দিন (যেমন: জানুয়ারি মাসের বেতন)।" };
  if (!Number.isInteger(amount) || amount <= 0) return { error: "সঠিক পরিমাণ দিন।" };
  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return { error: "শেষ তারিখ সঠিক নয়।" };

  const conds = [eq(schema.students.status, "active")];
  if (cls !== "all") {
    const n = Number(cls);
    if (!Number.isInteger(n) || n < 1 || n > 10) return { error: "শ্রেণি বেছে নিন।" };
    conds.push(eq(schema.students.classLevel, n));
  }
  if (section) conds.push(eq(schema.students.section, section));
  const students = await db.select({ id: schema.students.id }).from(schema.students).where(and(...conds));
  if (students.length === 0) return { error: "এই শ্রেণি/শাখায় কোনো শিক্ষার্থী নেই।" };

  // Skip students who already have an invoice with the same title.
  const existing = await db
    .select({ id: schema.feeInvoices.studentId })
    .from(schema.feeInvoices)
    .where(and(eq(schema.feeInvoices.title, title), inArray(schema.feeInvoices.studentId, students.map((s) => s.id))));
  const has = new Set(existing.map((e) => e.id));
  const fresh = students.filter((s) => !has.has(s.id));
  if (fresh.length) await db.insert(schema.feeInvoices).values(fresh.map((s) => ({ studentId: s.id, title, amount, dueDate })));

  await logAction(user.id, "create", "fee_invoices", null, { title, amount, classLevel: cls, section, count: fresh.length });
  revalidatePath("/admin/fees");
  const skipped = students.length - fresh.length;
  return { ok: `${toBn(fresh.length)} জনের বিল তৈরি হয়েছে${skipped ? `; ${toBn(skipped)} জনের আগেই এই বিল ছিল` : ""}।` };
}

export type ReviewPayState = { ok?: string; error?: string };

/** Office checks a guardian-reported bKash/Nagad/Rocket payment against its statement, then approves or rejects. */
export async function reviewPaymentRequest(id: string, approve: boolean): Promise<ReviewPayState> {
  const user = await requireStaff();
  const [req] = await db.select().from(schema.paymentRequests).where(eq(schema.paymentRequests.id, id));
  if (!req || req.status !== "pending") return { error: "এই পেমেন্টের সিদ্ধান্ত আগেই হয়েছে।" };
  if (!approve) {
    await db.update(schema.paymentRequests).set({ status: "rejected", reviewedBy: user.id }).where(eq(schema.paymentRequests.id, id));
    await logAction(user.id, "reject", "payment_requests", id, null);
    revalidatePath("/admin/fees");
    return { ok: "বাতিল করা হয়েছে।" };
  }
  const result = await db.transaction(async (tx) => {
    const r = await applyPayment(tx, req.studentId, req.amount, req.method, user.id, `TrxID ${req.trxId}`);
    if ("error" in r) return r;
    await tx.update(schema.paymentRequests).set({ status: "approved", reviewedBy: user.id, paymentId: r.paymentId }).where(eq(schema.paymentRequests.id, id));
    return r;
  });
  if ("error" in result) return { error: result.error };
  await logAction(user.id, "approve", "payment_requests", id, { receipt: result.receiptNo });
  revalidatePath("/admin/fees");
  revalidatePath("/app/fee");
  return { ok: `গ্রহণ করা হয়েছে — রসিদ ${result.receiptNo}` };
}
