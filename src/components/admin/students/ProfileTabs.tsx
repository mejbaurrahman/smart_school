"use client";

import { useState } from "react";
import { ProgressBar } from "@/components/admin/ui";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const SUBJECTS: [string, number][] = [
  ["বাংলা", 92],
  ["ইংরেজি", 85],
  ["গণিত", 88],
  ["বিজ্ঞান", 95],
  ["ইতিহাস ও সামাজিক বিজ্ঞান", 79],
  ["ডিজিটাল প্রযুক্তি", 90],
];

const NOTES = [
  { title: "গণিত অলিম্পিয়াডে জেলা পর্যায়ে ২য় স্থান", sub: "অর্জন · নভেম্বর ২০২৬" },
  { title: "অভিভাবক মিটিং — ইংরেজি লেখায় আরও অনুশীলন দরকার", sub: "শ্রেণি শিক্ষকের নোট · অক্টোবর ২০২৬" },
];

const TABS = ["ফলাফল (বার্ষিক)", "নোট ও অর্জন"];

export function ProfileTabs() {
  const [tab, setTab] = useState(0);
  return (
    <div className="flex flex-col gap-[18px]">
      <div role="tablist" className="flex flex-wrap gap-1.5 border-b border-divider pb-3">
        {TABS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={i === tab}
            onClick={() => setTab(i)}
            className={cn(
              "h-[42px] rounded-[10px] px-4 font-sans text-[15px] font-semibold",
              i === tab ? "bg-brand text-white" : "bg-canvas text-ink",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <ul role="tabpanel" className="m-0 flex list-none flex-col gap-3 p-0">
          {SUBJECTS.map(([n, m]) => (
            <li key={n} className="flex items-center gap-3.5">
              <span className="w-[200px] shrink-0 text-[15px]">{n}</span>
              <div className="flex-1">
                <ProgressBar value={m} label={n} thickness={10} />
              </div>
              <span className="w-10 text-right font-bold">{toBn(m)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div role="tabpanel" className="flex flex-col gap-3">
          {NOTES.map((n) => (
            <div key={n.title} className="rounded-[14px] bg-canvas px-4 py-3.5">
              <div className="font-semibold">{n.title}</div>
              <div className="text-[13px] text-muted">{n.sub}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
