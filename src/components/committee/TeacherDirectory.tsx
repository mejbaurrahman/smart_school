"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Eyebrow } from "@/components/ui/Eyebrow";

const FILTERS = ["সবাই", "প্রশাসন", "বিজ্ঞান", "ভাষা", "মানবিক"] as const;

const TEACHERS = [
  { name: "[প্রধান শিক্ষকের নাম]", role: "প্রধান শিক্ষক", dept: "প্রশাসন", bg: "#E0E7FF", fg: "#3730A3" },
  { name: "মো. করিম", role: "সিনিয়র শিক্ষক · গণিত", dept: "বিজ্ঞান", bg: "#E0E7FF", fg: "#3730A3" },
  { name: "শাহানা বেগম", role: "সহকারী শিক্ষক · বিজ্ঞান", dept: "বিজ্ঞান", bg: "#E0F2FE", fg: "#075985" },
  { name: "তানজিলা রহমান", role: "সহকারী শিক্ষক · ডিজিটাল প্রযুক্তি", dept: "বিজ্ঞান", bg: "#EDE9FE", fg: "#5B21B6" },
  { name: "নাসরিন আক্তার", role: "সিনিয়র শিক্ষক · বাংলা", dept: "ভাষা", bg: "#DCFCE7", fg: "#166534" },
  { name: "রবিউল ইসলাম", role: "সহকারী শিক্ষক · ইংরেজি", dept: "ভাষা", bg: "#FEF3C7", fg: "#92400E" },
  { name: "জাহিদ হাসান", role: "সহকারী শিক্ষক · ইতিহাস ও সামাজিক", dept: "মানবিক", bg: "#FCE7F3", fg: "#9D174D" },
  { name: "মাওলানা আব্দুল্লাহ", role: "সহকারী শিক্ষক · ধর্ম", dept: "মানবিক", bg: "#CCFBF1", fg: "#115E59" },
  { name: "আরিফ হোসেন", role: "শরীরচর্চা শিক্ষক", dept: "মানবিক", bg: "#FFEDD5", fg: "#9A3412" },
];

function initial(name: string) {
  if (name.startsWith("[")) return "প্র";
  return Array.from(name.replace("মো. ", "").replace("মাওলানা ", ""))[0];
}

export function TeacherDirectory() {
  const [filter, setFilter] = useState(0);
  const shown = TEACHERS.filter((t) => filter === 0 || t.dept === FILTERS[filter]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>শিক্ষকবৃন্দ</Eyebrow>
          <h2 className="text-[30px] sm:text-4xl">আমাদের শিক্ষকমণ্ডলী</h2>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="বিভাগ অনুযায়ী দেখুন">
          {FILTERS.map((f, i) => (
            <Chip key={f} selected={i === filter} onClick={() => setFilter(i)}>
              {f}
            </Chip>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4 p-0" aria-live="polite">
        {shown.map((t) => (
          <li
            key={t.name}
            className="flex flex-col items-center gap-2 rounded-[20px] border border-line bg-white p-5 text-center"
          >
            <div
              aria-hidden="true"
              className="flex size-[88px] items-center justify-center rounded-full font-display text-[32px] font-extrabold"
              style={{ background: t.bg, color: t.fg }}
            >
              {initial(t.name)}
            </div>
            <div className="text-[17px] font-bold">{t.name}</div>
            <div className="text-sm font-semibold text-brand">{t.role}</div>
            <div className="text-[13px] text-muted">[শিক্ষাগত যোগ্যতা]</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
