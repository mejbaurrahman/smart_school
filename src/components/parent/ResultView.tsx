"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const EXAMS = ["প্রথম সাময়িক", "দ্বিতীয় সাময়িক", "বার্ষিক"] as const;
const SUBJECTS = ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "ইতিহাস ও সামাজিক বিজ্ঞান", "ডিজিটাল প্রযুক্তি"];
// Sample marks per exam, in SUBJECTS order.
const MARKS = [
  [88, 72, 81, 90, 76, 84],
  [85, 78, 83, 92, 80, 86],
  [92, 85, 88, 95, 79, 90],
];
const POSITION = [5, 3, 2];

function grade(m: number) {
  if (m >= 80) return { g: "A+", bg: "#DCFCE7", fg: "#166534", pt: 5 };
  if (m >= 70) return { g: "A", bg: "#E0E7FF", fg: "#3730A3", pt: 4 };
  return { g: "A-", bg: "#FEF3C7", fg: "#92400E", pt: 3.5 };
}

export function ResultView() {
  const [ex, setEx] = useState(2);
  const marks = MARKS[ex];
  const gpa = marks.reduce((a, m) => a + grade(m).pt, 0) / marks.length;
  const overall = gpa >= 5 ? "A+" : gpa >= 4 ? "A" : "A-";

  return (
    <>
      <div role="group" aria-label="পরীক্ষা বাছাই" className="flex flex-wrap gap-2">
        {EXAMS.map((label, k) => (
          <button
            key={label}
            type="button"
            aria-pressed={k === ex}
            onClick={() => setEx(k)}
            className={cn(
              "h-10 rounded-full border px-3.5 text-sm font-semibold",
              k === ex ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <section aria-live="polite" className="flex items-center gap-5 rounded-3xl bg-ink p-5 text-white">
        <div
          className="flex size-28 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(#F59E0B ${(gpa / 5) * 360}deg, #2A3358 0)` }}
        >
          <div className="flex size-[88px] flex-col items-center justify-center rounded-full bg-ink">
            <div className="font-display text-[28px] leading-none font-extrabold">{toBn(gpa.toFixed(2))}</div>
            <div className="text-xs text-on-dark">GPA</div>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="text-sm text-on-dark">{EXAMS[ex]} পরীক্ষা ২০২৬</div>
          <div className="font-display text-[22px] font-bold">গ্রেড {overall}</div>
          <div className="text-sm text-on-dark">শ্রেণিতে অবস্থান: {toBn(POSITION[ex])}</div>
        </div>
      </section>

      <ul className="rounded-[20px] bg-white px-4 py-2">
        {marks.map((m, k) => {
          const g = grade(m);
          return (
            <li key={SUBJECTS[k]} className="flex items-center gap-3 border-b border-divider py-[9px] last:border-0">
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2 text-[15px] font-semibold">
                  <span>{SUBJECTS[k]}</span>
                  <span>{toBn(m)}</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-md bg-divider">
                  <div className="h-1.5 rounded-md" style={{ width: `${m}%`, background: m >= 80 ? "#16A34A" : "#4F46E5" }} />
                </div>
              </div>
              <span className="w-10 rounded-lg py-1 text-center text-sm font-bold" style={{ background: g.bg, color: g.fg }}>
                {g.g}
              </span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => window.print()}
        className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-[14px] bg-brand font-semibold text-white hover:bg-brand-strong"
      >
        <Icon name="download" size={20} />
        মার্কশিট ডাউনলোড (PDF)
      </button>
    </>
  );
}
