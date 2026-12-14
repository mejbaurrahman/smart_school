"use client";

import { useState } from "react";
import { BackLink, BottomBar, TopBar } from "@/components/mobile/Shell";
import { toBn } from "@/lib/bn";
import { CLASS_7A } from "./data";

// Sample marks: written out of 70, MCQ out of 30.
const START: [number, number][] = [
  [62, 28], [55, 24], [48, 22], [66, 27], [58, 26], [41, 19], [63, 25], [52, 23], [60, 29],
];

const fromBn = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

function grade(total: number) {
  if (total >= 80) return { g: "A+", c: "#166534" };
  if (total >= 70) return { g: "A", c: "#3730A3" };
  if (total >= 60) return { g: "A-", c: "#0369A1" };
  if (total >= 50) return { g: "B", c: "#92400E" };
  if (total >= 40) return { g: "C", c: "#92400E" };
  if (total >= 33) return { g: "D", c: "#92400E" };
  return { g: "F", c: "#991B1B" };
}

const input =
  "box-border h-10 w-14 rounded-[10px] border border-line-strong text-center text-[15px] outline-none focus:border-teacher focus:ring-2 focus:ring-teacher/20 aria-invalid:border-[#DC2626]";

export function MarksEntry() {
  const [rows, setRows] = useState(START.map(([w, m]) => [toBn(w), toBn(m)]));
  const [status, setStatus] = useState("");

  function set(i: number, col: 0 | 1, v: string) {
    setRows((r) => r.map((row, k) => (k === i ? (col === 0 ? [v, row[1]] : [row[0], v]) : row)));
    setStatus("");
  }

  return (
    <>
      <TopBar className="gap-3 pb-3.5">
        <div className="flex items-center gap-3">
          <BackLink href="/teacher" onCanvas={false} />
          <h1 className="text-xl font-bold">নম্বর এন্ট্রি</h1>
        </div>
        <dl className="flex gap-2">
          {[
            ["শ্রেণি", "৭ম (ক)"],
            ["বিষয়", "গণিত"],
            ["পরীক্ষা", "বার্ষিক"],
          ].map(([k, v]) => (
            <div key={k} className="flex-1 rounded-xl bg-canvas px-3 py-2.5 text-sm">
              <dt className="text-muted">{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </TopBar>

      <main className="flex flex-1 flex-col gap-2 px-4 py-3">
        <div className="flex gap-1.5 px-3 text-xs font-semibold text-muted" aria-hidden="true">
          <span className="w-7">রোল</span>
          <span className="flex-1">নাম</span>
          <span className="w-14 text-center">লিখিত/৭০</span>
          <span className="w-14 text-center">MCQ/৩০</span>
          <span className="w-10 text-right">গ্রেড</span>
        </div>
        {rows.map(([w, m], i) => {
          const wn = Number(fromBn(w));
          const mn = Number(fromBn(m));
          const wBad = w === "" || Number.isNaN(wn) || wn < 0 || wn > 70;
          const mBad = m === "" || Number.isNaN(mn) || mn < 0 || mn > 30;
          const g = wBad || mBad ? { g: "—", c: "#5B6280" } : grade(wn + mn);
          const name = CLASS_7A[i];
          return (
            <div key={name} className="flex items-center gap-1.5 rounded-[14px] border border-line bg-white px-3 py-2">
              <span className="w-7 text-sm font-bold text-muted">{toBn(i + 1)}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</span>
              <input
                aria-label={`${name}: লিখিত নম্বর (৭০-এর মধ্যে)`}
                inputMode="numeric"
                value={w}
                aria-invalid={wBad || undefined}
                onChange={(e) => set(i, 0, e.target.value)}
                className={input}
              />
              <input
                aria-label={`${name}: MCQ নম্বর (৩০-এর মধ্যে)`}
                inputMode="numeric"
                value={m}
                aria-invalid={mBad || undefined}
                onChange={(e) => set(i, 1, e.target.value)}
                className={input}
              />
              <span className="w-10 text-right text-sm font-bold" style={{ color: g.c }}>
                {g.g}
              </span>
            </div>
          );
        })}
        {status && (
          <p role="status" className="rounded-xl bg-success-soft px-3 py-2.5 text-sm font-semibold text-[#166534]">
            {status}
          </p>
        )}
      </main>

      <BottomBar className="flex gap-2.5">
        <button
          type="button"
          onClick={() => setStatus("খসড়া সংরক্ষিত হয়েছে")}
          className="h-[54px] flex-1 rounded-[14px] border border-line-strong bg-white text-[15px] font-semibold"
        >
          খসড়া রাখুন
        </button>
        <button
          type="button"
          onClick={() => setStatus("প্রধান শিক্ষকের অনুমোদনের জন্য পাঠানো হয়েছে")}
          className="h-[54px] flex-[1.4] rounded-[14px] bg-teacher text-[15px] font-bold text-white hover:bg-[#115E59]"
        >
          অনুমোদনে পাঠান
        </button>
      </BottomBar>
    </>
  );
}
