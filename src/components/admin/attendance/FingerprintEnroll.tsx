"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const FINGERS = ["বাম কনিষ্ঠা", "বাম অনামিকা", "বাম মধ্যমা", "বাম তর্জনী", "বাম বৃদ্ধা", "ডান বৃদ্ধা", "ডান তর্জনী", "ডান মধ্যমা", "ডান অনামিকা", "ডান কনিষ্ঠা"];
const SHORT = ["কনি", "অনা", "মধ্য", "তর্জ", "বৃদ্ধা", "বৃদ্ধা", "তর্জ", "মধ্য", "অনা", "কনি"];
/** Scans needed to build a reliable template for one finger. */
const SCANS_NEEDED = 3;

const PEOPLE = [
  { tab: "শিক্ষার্থী", name: "আয়েশা সিদ্দিকা — SS-২০২৬-০০৮৭", sub: "১ম শ্রেণি (ক) · নতুন ভর্তি" },
  { tab: "শিক্ষক / স্টাফ", name: "তানজিলা রহমান — TCH-০৪২", sub: "সহকারী শিক্ষক · ডিজিটাল প্রযুক্তি" },
];

export function FingerprintEnroll() {
  const [who, setWho] = useState(0);
  const [finger, setFinger] = useState(6);
  const [scans, setScans] = useState(1);
  const [done, setDone] = useState<number[]>([1]);
  const complete = done.includes(finger);

  return (
    <Panel className="flex flex-[1_1_360px] flex-col gap-3.5">
      <h2 className="text-xl">আঙুলের ছাপ নিবন্ধন</h2>
      <div role="tablist" className="flex gap-1.5 rounded-xl bg-canvas p-1">
        {PEOPLE.map((p, i) => (
          <button
            key={p.tab}
            type="button"
            role="tab"
            aria-selected={i === who}
            onClick={() => {
              setWho(i);
              setScans(0);
              setDone([]);
            }}
            className={cn("h-10 flex-1 rounded-[10px] font-sans text-sm font-semibold text-ink", i === who ? "bg-white" : "bg-transparent")}
          >
            {p.tab}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-canvas px-3.5 py-3 text-sm">
        <b>{PEOPLE[who].name}</b>
        <br />
        <span className="text-muted">{PEOPLE[who].sub}</span>
      </div>
      <div id="finger-label" className="text-sm font-semibold text-body">আঙুল বেছে নিন (দুটি আঙুল নিবন্ধন করা ভালো)</div>
      <div role="radiogroup" aria-labelledby="finger-label" className="grid grid-cols-5 gap-1.5">
        {FINGERS.map((full, i) => {
          const isDone = done.includes(i);
          const isSel = i === finger;
          return (
            <button
              key={full}
              type="button"
              role="radio"
              aria-checked={isSel}
              aria-label={full + (isDone ? " (নিবন্ধিত)" : "")}
              onClick={() => {
                setFinger(i);
                setScans(0);
              }}
              className={cn(
                "flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] border-2 p-0.5 font-sans text-[11px] font-semibold",
                isSel ? "border-brand" : "border-transparent",
                isDone ? "bg-success-soft text-[#166534]" : isSel ? "bg-brand-soft text-ink" : "bg-canvas text-ink",
              )}
            >
              {isDone ? "✓" : i < 5 ? "বাম" : "ডান"}
              <span>{SHORT[i]}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {Array.from({ length: SCANS_NEEDED }, (_, i) => (
            <div key={i} className={cn("h-2 flex-1 rounded-full", i < (complete ? SCANS_NEEDED : scans) ? "bg-brand" : "bg-line")} />
          ))}
        </div>
        <span className="text-[13px] text-muted" aria-live="polite">
          {complete ? "নিবন্ধিত" : `${toBn(scans)}/${toBn(SCANS_NEEDED)} বার স্ক্যান`}
        </span>
      </div>
      <button
        type="button"
        onClick={() => {
          if (complete) return;
          const n = scans + 1;
          if (n >= SCANS_NEEDED) {
            setScans(SCANS_NEEDED);
            setDone((d) => [...d, finger]);
          } else setScans(n);
        }}
        className={cn("h-[50px] rounded-xl border-0 font-sans text-[15px] font-bold text-white", complete ? "bg-[#16A34A]" : "bg-brand hover:bg-brand-strong")}
      >
        {complete ? `${FINGERS[finger]} নিবন্ধিত ✓` : `ডিভাইসে আঙুল রাখুন (${toBn(scans + 1)} নম্বর স্ক্যান)`}
      </button>
    </Panel>
  );
}
