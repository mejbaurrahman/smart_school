"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/cn";
import { METHOD_COLORS } from "@/lib/fees-shared";
import { toBn } from "@/lib/bn";

export type PayNumbers = { method: string; number: string }[];

/**
 * Inputs for reporting a bKash/Nagad/Rocket payment: method buttons, the school's number for that
 * method, amount, transaction ID and sender's number. Goes inside the caller's <form>.
 */
export function MobilePayFields({ numbers, total, compact }: { numbers: PayNumbers; total: number; compact?: boolean }) {
  const [k, setK] = useState(0);
  if (numbers.length === 0) {
    return <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink">অনলাইন পেমেন্টের নম্বর এখনো যোগ করা হয়নি। স্কুল অফিসে ফি জমা দিন।</p>;
  }
  const m = numbers[Math.min(k, numbers.length - 1)];
  const shown = /^\d{11}$/.test(m.number) ? formatPhone(m.number) : m.number;
  return (
    <div className="flex flex-col gap-3.5">
      <input type="hidden" name="method" value={m.method} />
      <div role="radiogroup" aria-label="পেমেন্ট মাধ্যম" className="grid grid-cols-3 gap-2.5">
        {numbers.map((x, i) => (
          <button
            key={x.method}
            type="button"
            role="radio"
            aria-checked={i === k}
            onClick={() => setK(i)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-[14px] border-2 bg-white font-sans text-[15px] font-bold text-ink",
              compact ? "h-[52px]" : "h-[58px]",
              i === k ? "border-brand" : "border-line hover:border-line-strong",
            )}
          >
            <span className="size-3 rounded-full" style={{ background: METHOD_COLORS[x.method] }} />
            {x.method}
          </button>
        ))}
      </div>
      <ol className="m-0 flex list-none flex-col gap-1.5 rounded-2xl bg-canvas px-4 py-3 text-sm leading-relaxed text-body">
        <li>
          ১. {m.method} অ্যাপ থেকে <b className="font-mono text-base text-ink">{shown}</b> নম্বরে <b>{toBn(total.toLocaleString("en-IN"))} টাকা</b> পেমেন্ট করুন।
        </li>
        <li>২. মেসেজে পাওয়া ট্রানজেকশন আইডি (TrxID) নিচে লিখুন।</li>
        <li>৩. স্কুল অফিস যাচাই করলে রসিদ তৈরি হবে ও বকেয়া কমে যাবে।</li>
      </ol>
      <div className="flex flex-wrap gap-3">
        <TextField label="টাকার পরিমাণ" name="amount" defaultValue={String(total)} inputMode="numeric" required compact={compact} className="flex-[1_1_120px]" />
        <TextField label="ট্রানজেকশন আইডি" name="trxId" placeholder="যেমন 9BX4K7LMQ2" autoCapitalize="characters" required compact={compact} className="flex-[2_1_180px]" />
      </div>
      <TextField label="যে নম্বর থেকে পাঠিয়েছেন" name="payerPhone" inputMode="tel" placeholder="01XXXXXXXXX" required compact={compact} />
    </div>
  );
}
