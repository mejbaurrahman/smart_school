"use client";

import { useActionState } from "react";
import { grade } from "@/lib/academic";
import { lookupResult, type LookupState } from "@/lib/actions/results";
import { toBn } from "@/lib/bn";
import { CLASS_LABELS } from "./data";

const control = "h-12 w-full rounded-xl border-0 bg-white px-3 font-sans text-[15px] text-ink outline-none focus:ring-2 focus:ring-accent";

export function ResultLookup({ exams }: { exams: { id: string; label: string }[] }) {
  const [state, action, pending] = useActionState<LookupState, FormData>(lookupResult, {});
  const r = state.result;
  if (exams.length === 0) return <p className="m-0 rounded-xl bg-white/10 p-4 text-on-brand">এখনো কোনো পরীক্ষার ফলাফল প্রকাশ হয়নি।</p>;
  return (
    <>
      <form action={action} className="flex flex-col gap-[18px]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm">
            শ্রেণি
            <select name="classLevel" className={control} defaultValue="7">
              {CLASS_LABELS.map((c, i) => (
                <option key={c} value={i + 1}>
                  {c} শ্রেণি
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            পরীক্ষা
            <select name="exam" className={control}>
              {exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            রোল নম্বর
            <input name="roll" className={control} placeholder="যেমন: ১২" inputMode="numeric" required />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            শাখা (দরকার হলে)
            <input name="section" className={control} placeholder="যেমন: ক" />
          </label>
        </div>
        <button type="submit" disabled={pending} className="self-start rounded-xl bg-accent px-[26px] py-3.5 font-sans font-bold text-ink hover:bg-[#e8930a]">
          {pending ? "খোঁজা হচ্ছে…" : "ফলাফল দেখুন"}
        </button>
      </form>
      <div aria-live="polite">
        {state.error && <p className="m-0 rounded-xl bg-white px-4 py-3 font-semibold text-[#991B1B]">{state.error}</p>}
        {r && (
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 text-ink">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-sm text-muted">{toBn(r.exam)}</div>
                <div className="font-display text-xl font-bold">{r.name}</div>
                <div className="text-sm text-muted">
                  {CLASS_LABELS[r.classLevel - 1]} শ্রেণি · শাখা {r.section} · রোল {r.roll === null ? "—" : toBn(r.roll)}
                </div>
              </div>
              <div className="rounded-xl bg-ink px-4 py-2 text-center text-white">
                <div className="font-display text-2xl font-extrabold">{toBn(r.gpa.toFixed(2))}</div>
                <div className="text-xs">GPA · {r.letter}</div>
              </div>
            </div>
            <ul className="m-0 list-none p-0">
              {r.subjects.map((s) => {
                const g = grade(s.pct);
                return (
                  <li key={s.subject} className="flex items-center justify-between gap-2 border-b border-divider py-2 text-[15px] last:border-0">
                    <span>{s.subject}</span>
                    <span className="flex items-center gap-2">
                      <b>{toBn(s.total)}</b>
                      <span className="w-9 rounded-md py-0.5 text-center text-xs font-bold" style={{ background: g.bg, color: g.fg }}>
                        {g.g}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="text-sm text-muted">শ্রেণিতে অবস্থান: {toBn(r.position)}</div>
          </div>
        )}
      </div>
    </>
  );
}
