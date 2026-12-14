"use client";

import { useState } from "react";
import { Callout, ClassTabs, Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { SUBJECT_TEACHERS as S } from "../sample-data";

const DAYS = ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতি"];
const PERIODS = [
  ["১ম", "৮:০০"],
  ["২য়", "৮:৪৫"],
  ["৩য়", "৯:৩০"],
  ["৪র্থ", "১০:৩০"],
  ["৫ম", "১১:১৫"],
  ["৬ষ্ঠ", "১২:০০"],
];
const INITIAL: (number | null)[][] = [
  [0, 1, 2, 3, 4, 5],
  [1, 0, 3, 2, 6, 7],
  [2, 3, 0, 1, 5, 4],
  [0, 2, 1, 6, 3, 7],
  [3, 1, 0, 2, 4, 6],
  [1, 0, 2, 3, 7, 5],
];
/** Sample clash: Tuesday 3rd period, the teacher is also in 8th (খ). */
const CONFLICT = { row: 3, col: 2 };

const cols = "grid grid-cols-[90px_repeat(6,minmax(0,1fr))] gap-2";

export function RoutineBuilder() {
  const [cls, setCls] = useState(6);
  const [pick, setPick] = useState<number | null>(0);
  const [grid, setGrid] = useState(INITIAL);

  const load = S.map((_, i) => grid.flat().filter((x) => x === i).length);

  return (
    <>
      <ClassTabs labels={CLASS_LABELS} value={cls} onChange={setCls} />
      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[1_1_240px] flex-col gap-2.5 p-5">
          <h2 className="text-lg">বিষয় ও শিক্ষক</h2>
          {S.map((s, i) => (
            <button
              key={s.subject}
              type="button"
              aria-pressed={pick === i}
              onClick={() => setPick(i)}
              className={cn(
                "flex min-h-[52px] items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left font-sans",
                pick === i ? "border-ink" : "border-transparent",
              )}
              style={{ background: s.bg }}
            >
              <span className="flex-1">
                <span className="block text-[15px] font-bold" style={{ color: s.fg }}>{s.subject}</span>
                <span className="block text-xs text-body">{s.teacher}</span>
              </span>
              <span className="text-xs text-body">{toBn(load[i])}টি</span>
            </button>
          ))}
          <button
            type="button"
            aria-pressed={pick === null}
            onClick={() => setPick(null)}
            className={cn(
              "min-h-11 rounded-xl border border-dashed bg-white font-sans text-sm text-muted",
              pick === null ? "border-ink" : "border-dropzone",
            )}
          >
            ঘর খালি করুন (মুছুন)
          </button>
        </Panel>

        <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-4">
          <Panel className="overflow-x-auto p-5">
            <div className="flex min-w-[760px] flex-col gap-2" role="grid" aria-label={`${CLASS_LABELS[cls]} শ্রেণির রুটিন`}>
              <div className={cols} role="row">
                <span />
                {PERIODS.map(([n, t]) => (
                  <div key={n} role="columnheader" className="text-center text-[13px] text-muted">
                    <b className="text-sm text-ink">{n}</b>
                    <br />
                    {t}
                  </div>
                ))}
              </div>
              {DAYS.map((day, r) => (
                <div key={day} className={cols} role="row">
                  <div role="rowheader" className="flex items-center font-display text-base font-bold">{day}</div>
                  {grid[r].map((v, c) => {
                    const s = v == null ? null : S[v];
                    const conflict = r === CONFLICT.row && c === CONFLICT.col;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="gridcell"
                        aria-label={`${day}, ${PERIODS[c][0]} পিরিয়ড: ${s ? s.subject : "খালি"}`}
                        onClick={() =>
                          setGrid((g) => g.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? pick : x)) : row)))
                        }
                        className={cn(
                          "flex h-16 flex-col items-center justify-center rounded-xl border p-1 font-sans",
                          conflict ? "border-accent" : "border-transparent",
                        )}
                        style={{ background: s ? s.bg : "#F6F7FB" }}
                      >
                        <span className="text-sm font-bold" style={{ color: s ? s.fg : "#9AA0B8" }}>
                          {s ? s.subject : "+"}
                        </span>
                        <span className="text-[11px] text-body">{s?.teacher}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </Panel>
          <div className="flex flex-wrap gap-4">
            <Callout tone="warn" className="flex-[1_1_280px]">
              <b>সংঘর্ষ পরীক্ষা:</b> মঙ্গলবার ৩য় পিরিয়ডে শাহানা ম্যাডাম ৮ম (খ)-তেও ক্লাস নিচ্ছেন। অন্য শিক্ষক বা সময় বেছে নিন।
            </Callout>
            <Callout tone="brand" className="flex-[1_1_280px]">
              <b>প্রকাশ করলে:</b> শিক্ষক ও অভিভাবকের অ্যাপে রুটিন সাথে সাথে আপডেট হবে, ওয়েবসাইটেও দেখা যাবে।
            </Callout>
          </div>
        </div>
      </div>
    </>
  );
}
