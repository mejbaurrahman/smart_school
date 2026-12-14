import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { AppFeePay } from "@/components/parent/AppFeePay";
import { NoChild } from "@/components/parent/NoChild";
import { ParentTabs } from "@/components/parent/ParentTabs";
import { formatTaka, toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { bnDate, todayISO } from "@/lib/dates";
import { guardianContext, openBills, paymentRequestsOf, recentPayments } from "@/lib/data/guardian";
import { payNumbers } from "@/lib/data/paynumbers";

export const metadata: Metadata = { title: "ফি পেমেন্ট" };

const REQ = {
  pending: { label: "যাচাই চলছে", cls: "bg-warn-soft text-[#92400E]" },
  approved: { label: "গৃহীত", cls: "bg-success-soft text-[#166534]" },
  rejected: { label: "বাতিল", cls: "bg-[#FEE2E2] text-[#991B1B]" },
} as Record<string, { label: string; cls: string }>;

export default async function AppFeePage() {
  const { child } = await guardianContext("/app/fee");
  if (!child) {
    return (
      <>
        <ScreenBody>
          <ScreenTitle back="/app" title="ফি পেমেন্ট" />
          <NoChild />
        </ScreenBody>
        <ParentTabs active="/app/fee" />
      </>
    );
  }
  const [bills, payments, requests, numbers] = await Promise.all([openBills(child.id), recentPayments(child.id), paymentRequestsOf(child.id), payNumbers()]);
  const total = bills.reduce((a, b) => a + b.amount - b.paidAmount, 0);
  const pendingSum = requests.filter((r) => r.status === "pending").reduce((a, r) => a + r.amount, 0);
  const next = bills.find((b) => b.dueDate)?.dueDate;
  const today = todayISO();

  return (
    <>
      <ScreenBody>
        <ScreenTitle back="/app" title="ফি পেমেন্ট" />
        <section className="rounded-3xl bg-brand p-5 text-white">
          <div className="text-sm text-on-brand">
            মোট বকেয়া · {child.name} ({CLASS_LABELS[child.classLevel - 1]})
          </div>
          <div className="font-display text-4xl font-extrabold">{formatTaka(total)}</div>
          {next && <div className="text-[13px] text-on-brand">শেষ তারিখ: {bnDate(next)}</div>}
        </section>

        {bills.length > 0 ? (
          <ul className="rounded-[20px] bg-white px-4 py-1.5">
            {bills.map((b) => (
              <li key={b.id} className="flex justify-between gap-3 border-b border-divider py-3 text-[15px] last:border-0">
                <span>
                  {b.title}
                  {b.dueDate && <span className={cn("block text-xs", b.dueDate < today ? "text-[#B91C1C]" : "text-muted")}>শেষ তারিখ {bnDate(b.dueDate)}</span>}
                </span>
                <span className="font-semibold">{formatTaka(b.amount - b.paidAmount)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[20px] bg-success-soft px-4 py-3.5 font-semibold text-[#166534]">কোনো বকেয়া নেই। ধন্যবাদ!</p>
        )}

        {pendingSum > 0 && (
          <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink">{formatTaka(pendingSum)} অফিসের যাচাইয়ের অপেক্ষায়।</p>
        )}

        {total - pendingSum > 0 && <AppFeePay studentId={child.id} total={total - pendingSum} numbers={numbers} />}

        {(requests.length > 0 || payments.length > 0) && (
          <section className="rounded-[20px] bg-white px-4 py-3">
            <h2 className="mb-1.5 text-base font-bold">সাম্প্রতিক লেনদেন</h2>
            <ul>
              {requests
                .filter((r) => r.status !== "approved")
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 border-b border-divider py-2.5 text-sm last:border-0">
                    <span>
                      {r.method} · <span className="font-mono">{r.trxId}</span>
                      <span className="block text-xs text-muted">{bnDate(r.createdAt)}</span>
                    </span>
                    <span className="text-right">
                      <b>{formatTaka(r.amount)}</b>
                      <span className={cn("mt-0.5 block rounded-md px-1.5 text-xs font-semibold", REQ[r.status]?.cls)}>{REQ[r.status]?.label}</span>
                    </span>
                  </li>
                ))}
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 border-b border-divider py-2.5 text-sm last:border-0">
                  <span>
                    রসিদ <span className="font-mono">{p.receiptNo}</span>
                    <span className="block text-xs text-muted">
                      {p.method} · {bnDate(p.paidAt)}
                    </span>
                  </span>
                  <b>{formatTaka(p.amount)}</b>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-muted">মোট {toBn(payments.length)}টি সাম্প্রতিক রসিদ দেখানো হচ্ছে।</p>
          </section>
        )}
      </ScreenBody>
      <ParentTabs active="/app/fee" />
    </>
  );
}
