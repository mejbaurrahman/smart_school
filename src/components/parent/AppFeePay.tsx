"use client";

import { useActionState } from "react";
import { MobilePayFields, type PayNumbers } from "@/components/fee/MobilePayFields";
import { Icon } from "@/components/ui/Icon";
import { requestPaymentApp, type PayRequestState } from "@/lib/actions/guardian";

/** Report a bKash/Nagad/Rocket payment for the office to verify. */
export function AppFeePay({ studentId, total, numbers }: { studentId: string; total: number; numbers: PayNumbers }) {
  const [state, run, pending] = useActionState<PayRequestState, FormData>(requestPaymentApp, {});

  if (state.ok) {
    return (
      <section role="status" className="flex flex-col items-center gap-3 rounded-3xl bg-white px-5 py-8 text-center">
        <div className="flex size-[72px] items-center justify-center rounded-full bg-success-soft text-success">
          <Icon name="check" size={34} strokeWidth={2.4} />
        </div>
        <h2 className="text-[22px] font-bold">তথ্য জমা হয়েছে</h2>
        <p className="text-[15px] text-muted">{state.ok}</p>
      </section>
    );
  }

  return (
    <form action={run} className="flex flex-col gap-3.5">
      <input type="hidden" name="studentId" value={studentId} />
      <h2 className="font-display text-[17px] font-bold">মোবাইল ব্যাংকিংয়ে পরিশোধ</h2>
      <MobilePayFields numbers={numbers} total={total} compact />
      {state.error && (
        <p role="alert" className="m-0 text-sm font-semibold text-[#B91C1C]">
          {state.error}
        </p>
      )}
      {numbers.length > 0 && (
        <button type="submit" disabled={pending} className="h-[54px] shrink-0 rounded-[14px] bg-ink text-base font-bold text-white hover:bg-[#1c2650] disabled:opacity-60">
          {pending ? "জমা হচ্ছে…" : "পেমেন্টের তথ্য জমা দিন"}
        </button>
      )}
    </form>
  );
}
