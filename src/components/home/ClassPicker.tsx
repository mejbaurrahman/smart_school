"use client";

import Link from "next/link";
import { useState } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/cn";
import { CLASS_LABELS, subjectsFor } from "./data";

export function ClassPicker({ subjects }: { subjects: string[][] }) {
  const [active, setActive] = useState(6);
  const name = CLASS_LABELS[active];

  return (
    <div className="flex flex-wrap gap-10 rounded-[28px] border border-line bg-white p-6 sm:p-10">
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-5">
        <Eyebrow>একাডেমিক</Eyebrow>
        <h2 className="text-4xl leading-tight">১ম থেকে ১০ম শ্রেণি</h2>
        <p className="m-0 leading-relaxed text-muted">শ্রেণি বেছে নিন — বিষয়, রুটিন আর সিলেবাস দেখুন।</p>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="শ্রেণি নির্বাচন">
          {CLASS_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={cn(
                "h-12 min-w-16 rounded-xl border font-display text-[17px] font-bold transition-colors",
                i === active ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink hover:border-muted",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-[20px] bg-canvas p-7" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-2xl">{name} শ্রেণি</h3>
          <span className="rounded-full bg-[#E0E7FF] px-3 py-1 text-sm font-semibold text-[#3730A3]">
            {active < 5 ? "প্রাথমিক" : "মাধ্যমিক"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(subjects[active]?.length ? subjects[active] : subjectsFor(active)).map((s) => (
            <span key={s} className="rounded-[10px] border border-line bg-white px-3.5 py-2 text-[15px]">
              {s}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-1 font-semibold">
          <Link href="/#result">ফলাফল দেখুন →</Link>
          <Link href="/admission">ভর্তি আবেদন →</Link>
        </div>
      </div>
    </div>
  );
}
