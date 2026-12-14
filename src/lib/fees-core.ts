import "server-only";
import { eq, like, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatTaka } from "@/lib/bn";
import { todayISO } from "@/lib/dates";
import { unpaidInvoices } from "@/lib/data/fees";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Record a payment inside a transaction: numbered receipt, spread over the oldest unpaid bills first.
 * Refuses more than the student owes.
 */
export async function applyPayment(tx: Tx, studentId: string, amount: number, method: string, receivedBy: string | null, note?: string) {
  const bills = await unpaidInvoices(studentId, tx);
  const totalDue = bills.reduce((a, b) => a + b.amount - b.paidAmount, 0);
  if (amount > totalDue) return { error: `বকেয়ার (${formatTaka(totalDue)}) চেয়ে বেশি নেওয়া যাবে না।` } as const;

  const prefix = `R-${todayISO().slice(0, 4)}-`;
  const [{ max }] = await tx
    .select({ max: sql<string | null>`max(${schema.feePayments.receiptNo})` })
    .from(schema.feePayments)
    .where(like(schema.feePayments.receiptNo, `${prefix}%`));
  const receiptNo = prefix + String((max ? Number(max.slice(prefix.length)) : 0) + 1).padStart(5, "0");

  const paidAt = new Date();
  const [payment] = await tx.insert(schema.feePayments).values({ studentId, amount, method, receiptNo, receivedBy, note, paidAt }).returning();
  let left = amount;
  for (const b of bills) {
    if (left <= 0) break;
    const take = Math.min(left, b.amount - b.paidAmount);
    left -= take;
    await tx.update(schema.feeInvoices).set({ paidAmount: b.paidAmount + take, paidAt, method, receiptNo }).where(eq(schema.feeInvoices.id, b.id));
  }
  return { receiptNo, remaining: totalDue - amount, paidAt, paymentId: payment.id } as const;
}
