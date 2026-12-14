"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { subjectColor } from "@/lib/academic";

export type DirectoryTeacher = { id: string; name: string; designation: string; subject: string | null; department: string | null; qualification: string | null };

function initial(name: string) {
  if (name.startsWith("[")) return "প্র";
  return Array.from(name.replace(/^(মো\.|মোঃ|মাওলানা|ড\.)\s*/, ""))[0] ?? "?";
}

export function TeacherDirectory({ teachers }: { teachers: DirectoryTeacher[] }) {
  const departments = Array.from(new Set(teachers.map((t) => t.department).filter((d): d is string => !!d)));
  const filters = ["সবাই", ...departments];
  const [filter, setFilter] = useState(0);
  const shown = teachers.filter((t) => filter === 0 || t.department === filters[filter]);

  if (teachers.length === 0) return null;
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>শিক্ষকবৃন্দ</Eyebrow>
          <h2 className="text-[30px] sm:text-4xl">আমাদের শিক্ষকমণ্ডলী</h2>
        </div>
        {departments.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="বিভাগ অনুযায়ী দেখুন">
            {filters.map((f, i) => (
              <Chip key={f} selected={i === filter} onClick={() => setFilter(i)}>
                {f}
              </Chip>
            ))}
          </div>
        )}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4 p-0" aria-live="polite">
        {shown.map((t, i) => {
          const c = subjectColor(i);
          return (
            <li key={t.id} className="flex flex-col items-center gap-2 rounded-[20px] border border-line bg-white p-5 text-center">
              <div
                aria-hidden="true"
                className="flex size-[88px] items-center justify-center rounded-full font-display text-[32px] font-extrabold"
                style={{ background: c.bg, color: c.fg }}
              >
                {initial(t.name)}
              </div>
              <div className="text-[17px] font-bold">{t.name}</div>
              <div className="text-sm font-semibold text-brand">{[t.designation, t.subject].filter(Boolean).join(" · ")}</div>
              {t.qualification && <div className="text-[13px] text-muted">{t.qualification}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
