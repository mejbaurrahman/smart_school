"use client";

import { useActionState, useState } from "react";
import { BottomBar } from "@/components/mobile/Shell";
import { grade } from "@/lib/academic";
import { saveMarks, type TeacherFormState } from "@/lib/actions/teacher";
import { toBn } from "@/lib/bn";
import { parseNumber } from "@/lib/dates";

export type MarkRow = { id: string; name: string; roll: number | null; written: number | null; mcq: number | null };

const input =
  "box-border h-10 w-14 rounded-[10px] border border-line-strong text-center text-[15px] outline-none focus:border-teacher focus:ring-2 focus:ring-teacher/20 aria-invalid:border-[#DC2626]";

export function MarksEntry({
  examId,
  classLevel,
  section,
  subject,
  wMax,
  mMax,
  rows: initial,
  locked,
}: {
  examId: string;
  classLevel: number;
  section: string;
  subject: string;
  wMax: number;
  mMax: number;
  rows: MarkRow[];
  locked: boolean;
}) {
  const [rows, setRows] = useState(() => initial.map((r) => [r.written == null ? "" : toBn(r.written), r.mcq == null ? "" : toBn(r.mcq)]));
  const [state, run, pending] = useActionState<TeacherFormState, FormData>(saveMarks.bind(null, examId, classLevel, section, subject), {});
  const [dirty, setDirty] = useState(false);

  function set(i: number, col: 0 | 1, v: string) {
    setRows((r) => r.map((row, k) => (k === i ? (col === 0 ? [v, row[1]] : [row[0], v]) : row)));
    setDirty(true);
  }

  return (
    <form action={(f) => { setDirty(false); run(f); }} className="flex flex-1 flex-col">
      <main className="flex flex-1 flex-col gap-2 px-4 py-3">
        {locked && <p className="rounded-xl bg-warn-soft px-3 py-2.5 text-sm text-warn-ink">ফলাফল প্রকাশ হয়ে গেছে — নম্বর আর বদলানো যাবে না।</p>}
        <div className="flex gap-1.5 px-3 text-xs font-semibold text-muted" aria-hidden="true">
          <span className="w-7">রোল</span>
          <span className="flex-1">নাম</span>
          <span className="w-14 text-center">লিখিত/{toBn(wMax)}</span>
          <span className="w-14 text-center">MCQ/{toBn(mMax)}</span>
          <span className="w-10 text-right">গ্রেড</span>
        </div>
        {initial.length === 0 && <p className="text-[15px] text-muted">এই শ্রেণিতে কোনো শিক্ষার্থী নেই।</p>}
        {initial.map((s, i) => {
          const [w, m] = rows[i];
          const wn = parseNumber(w);
          const mn = parseNumber(m);
          const wBad = w !== "" && (!Number.isInteger(wn) || wn < 0 || wn > wMax);
          const mBad = m !== "" && (!Number.isInteger(mn) || mn < 0 || mn > mMax);
          const empty = w === "" && m === "";
          const g = empty || wBad || mBad ? { g: "—", fg: "#5B6280" } : grade(Math.round((((w ? wn : 0) + (m ? mn : 0)) / (wMax + mMax)) * 100));
          return (
            <div key={s.id} className="flex items-center gap-1.5 rounded-[14px] border border-line bg-white px-3 py-2">
              <span className="w-7 text-sm font-bold text-muted">{toBn(s.roll ?? i + 1)}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{s.name}</span>
              <input
                name={`w.${s.id}`}
                aria-label={`${s.name}: লিখিত নম্বর (${toBn(wMax)}-এর মধ্যে)`}
                inputMode="numeric"
                value={w}
                disabled={locked}
                aria-invalid={wBad || undefined}
                onChange={(e) => set(i, 0, e.target.value)}
                className={input}
              />
              <input
                name={`m.${s.id}`}
                aria-label={`${s.name}: MCQ নম্বর (${toBn(mMax)}-এর মধ্যে)`}
                inputMode="numeric"
                value={m}
                disabled={locked}
                aria-invalid={mBad || undefined}
                onChange={(e) => set(i, 1, e.target.value)}
                className={input}
              />
              <span className="w-10 text-right text-sm font-bold" style={{ color: g.fg }}>
                {g.g}
              </span>
            </div>
          );
        })}
      </main>

      {!locked && initial.length > 0 && (
        <BottomBar className="flex flex-col gap-2">
          {state.error && (
            <p role="alert" className="m-0 text-center text-sm font-semibold text-[#B91C1C]">
              {state.error}
            </p>
          )}
          {state.ok && !dirty ? (
            <p role="status" className="m-0 flex min-h-[54px] items-center justify-center rounded-[14px] bg-success-soft px-3 text-center font-bold text-[#166534]">
              {state.ok}
            </p>
          ) : (
            <button type="submit" disabled={pending} className="h-[54px] rounded-[14px] bg-teacher text-[15px] font-bold text-white hover:bg-[#115E59] disabled:opacity-60">
              {pending ? "সংরক্ষণ হচ্ছে…" : "নম্বর সংরক্ষণ করুন"}
            </button>
          )}
        </BottomBar>
      )}
    </form>
  );
}
