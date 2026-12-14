"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { formatTaka } from "@/lib/bn";
import { cn } from "@/lib/cn";

const ITEMS = [
  { n: "ডিসেম্বর মাসের বেতন", a: 1500 },
  { n: "বার্ষিক পরীক্ষা ফি", a: 600 },
  { n: "ICT ল্যাব ফি", a: 200 },
];
const METHODS = [
  { n: "বিকাশ", dot: "#E2136E" },
  { n: "নগদ", dot: "#F7941D" },
  { n: "রকেট", dot: "#8C3494" },
  { n: "কার্ড", dot: "#4F46E5" },
];

export function AppFeePay() {
  const [method, setMethod] = useState(0);
  const [paid, setPaid] = useState(false);
  const total = formatTaka(ITEMS.reduce((a, i) => a + i.a, 0));

  if (paid) {
    return (
      <section role="status" className="flex flex-col items-center gap-3 rounded-3xl bg-white px-5 py-8 text-center">
        <div className="flex size-[72px] items-center justify-center rounded-full bg-success-soft text-success">
          <Icon name="check" size={34} strokeWidth={2.4} />
        </div>
        <h2 className="text-[22px] font-bold">পেমেন্ট সফল হয়েছে</h2>
        <p className="text-[15px] text-muted">
          {total} · {METHODS[method].n}
          <br />
          রসিদ নম্বর: SS-২০২৬-১২৪৮
        </p>
        <button
          type="button"
          onClick={() => setPaid(false)}
          className="h-12 rounded-[14px] border border-line-strong bg-white px-[22px] text-[15px] font-semibold"
        >
          রসিদ ডাউনলোড
        </button>
      </section>
    );
  }

  return (
    <>
      <section className="rounded-3xl bg-brand p-5 text-white">
        <div className="text-sm text-on-brand">মোট বকেয়া · রাফি আহমেদ (৭ম)</div>
        <div className="font-display text-4xl font-extrabold">{total}</div>
        <div className="text-[13px] text-on-brand">শেষ তারিখ: ২০ ডিসেম্বর ২০২৬</div>
      </section>

      <ul className="rounded-[20px] bg-white px-4 py-1.5">
        {ITEMS.map((it) => (
          <li key={it.n} className="flex justify-between border-b border-divider py-3 text-[15px] last:border-0">
            <span>{it.n}</span>
            <span className="font-semibold">{formatTaka(it.a)}</span>
          </li>
        ))}
      </ul>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-display text-[17px] font-bold">পেমেন্ট মাধ্যম</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {METHODS.map((m, k) => (
            <button
              key={m.n}
              type="button"
              aria-pressed={k === method}
              onClick={() => setMethod(k)}
              className={cn(
                "flex h-[60px] items-center justify-center gap-2 rounded-[14px] border-2 bg-white text-[15px] font-bold text-ink",
                k === method ? "border-brand" : "border-line",
              )}
            >
              <span className="size-3 rounded-full" style={{ background: m.dot }} />
              {m.n}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => setPaid(true)}
        className="h-[54px] shrink-0 rounded-[14px] bg-ink text-base font-bold text-white hover:bg-[#1c2650]"
      >
        {total} পরিশোধ করুন
      </button>
    </>
  );
}
