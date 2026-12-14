"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { grade } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

export type ExamResult = {
  exam: string;
  gpa: number;
  letter: string;
  position: number;
  classSize: number;
  subjects: { subject: string; total: number; max: number; pct: number }[];
};

export function ResultView({ results, name }: { results: ExamResult[]; name: string }) {
  const [ex, setEx] = useState(0);
  if (results.length === 0) {
    return <p className="rounded-[20px] bg-white px-4 py-4 text-[15px] text-muted">এখনো কোনো পরীক্ষার ফলাফল প্রকাশ হয়নি।</p>;
  }
  const r = results[ex];

  return (
    <>
      {results.length > 1 && (
        <div role="group" aria-label="পরীক্ষা বাছাই" className="flex flex-wrap gap-2">
          {results.map((x, k) => (
            <button
              key={x.exam}
              type="button"
              aria-pressed={k === ex}
              onClick={() => setEx(k)}
              className={cn(
                "h-10 rounded-full border px-3.5 text-sm font-semibold",
                k === ex ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink",
              )}
            >
              {x.exam}
            </button>
          ))}
        </div>
      )}

      <div className="print-area flex flex-col gap-4">
        <section aria-live="polite" className="flex items-center gap-5 rounded-3xl bg-ink p-5 text-white">
          <div
            className="flex size-28 shrink-0 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(#F59E0B ${(r.gpa / 5) * 360}deg, #2A3358 0)` }}
          >
            <div className="flex size-[88px] flex-col items-center justify-center rounded-full bg-ink">
              <div className="font-display text-[28px] leading-none font-extrabold">{toBn(r.gpa.toFixed(2))}</div>
              <div className="text-xs text-on-dark">GPA</div>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="text-sm text-on-dark">
              {name} · {r.exam}
            </div>
            <div className="font-display text-[22px] font-bold">গ্রেড {r.letter}</div>
            <div className="text-sm text-on-dark">
              শ্রেণিতে অবস্থান: {toBn(r.position)} / {toBn(r.classSize)}
            </div>
          </div>
        </section>

        <ul className="rounded-[20px] bg-white px-4 py-2">
          {r.subjects.map((s) => {
            const g = grade(s.pct);
            return (
              <li key={s.subject} className="flex items-center gap-3 border-b border-divider py-[9px] last:border-0">
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2 text-[15px] font-semibold">
                    <span>{s.subject}</span>
                    <span>
                      {toBn(s.total)}
                      {s.max !== 100 && <span className="text-xs font-normal text-muted"> / {toBn(s.max)}</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-md bg-divider">
                    <div className="h-1.5 rounded-md" style={{ width: `${Math.min(100, s.pct)}%`, background: s.pct >= 80 ? "#16A34A" : s.pct < 33 ? "#DC2626" : "#4F46E5" }} />
                  </div>
                </div>
                <span className="w-10 rounded-lg py-1 text-center text-sm font-bold" style={{ background: g.bg, color: g.fg }}>
                  {g.g}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-[14px] bg-brand font-semibold text-white hover:bg-brand-strong"
      >
        <Icon name="download" size={20} />
        মার্কশিট প্রিন্ট / PDF
      </button>
    </>
  );
}
