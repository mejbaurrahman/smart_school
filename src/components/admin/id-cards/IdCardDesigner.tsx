"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { useSchool } from "@/components/school/SchoolProvider";
import { Button } from "@/components/ui/Button";
import { IdCard, type IdCardStudent } from "./IdCard";

const SWATCHES = [
  { color: "#4F46E5", name: "নীল" },
  { color: "#0F766E", name: "সবুজ" },
  { color: "#B91C1C", name: "লাল" },
  { color: "#101935", name: "গাঢ় নীল" },
];

export function IdCardDesigner({ student, session, classLink }: { student: IdCardStudent | null; session: string; classLink: string | null }) {
  const school = useSchool();
  const [swatch, setSwatch] = useState(0);
  const accent = SWATCHES[swatch].color;

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex flex-[1_1_280px] flex-col gap-[18px] print:hidden">
        <h2 className="text-lg">কার্ড সেটিং</h2>
        <form className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1.5 text-sm font-semibold text-body">
            শিক্ষার্থী আইডি
            <input name="code" defaultValue={student?.studentCode ?? ""} placeholder="SS-2026-0001" className="min-h-[42px] rounded-xl border border-line-strong px-3 font-normal" />
          </label>
          <Button type="submit" size="sm" variant="outline">
            খুঁজুন
          </Button>
        </form>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold text-body">কার্ডের রং</legend>
          <div className="flex gap-2.5">
            {SWATCHES.map((s, i) => (
              <button
                key={s.color}
                type="button"
                aria-label={s.name}
                aria-pressed={i === swatch}
                onClick={() => setSwatch(i)}
                className="size-11 rounded-xl border-[3px]"
                style={{ background: s.color, borderColor: i === swatch ? "#F59E0B" : "#fff" }}
              />
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => window.print()} disabled={!student}>
            এই কার্ড প্রিন্ট
          </Button>
          {classLink && (
            <a href={`${classLink}&color=${encodeURIComponent(accent)}`} className="inline-flex min-h-10 items-center rounded-xl border border-line-strong px-3 text-sm font-semibold text-ink hover:text-ink">
              পুরো শাখার কার্ড
            </a>
          )}
        </div>
        <div className="rounded-[14px] bg-canvas px-4 py-3.5 text-sm leading-[1.7] text-body">
          QR কোডে থাকে শুধু শিক্ষার্থী আইডি। গেটের স্ক্যানার, লাইব্রেরি ও ফি কাউন্টারে এটি দিয়ে শিক্ষার্থী খোঁজা যায়।
        </div>
      </Panel>

      <div className="print-area flex min-w-0 flex-[999_1_700px] flex-wrap justify-center gap-7 rounded-3xl bg-[#E9ECF5] px-5 py-9 print:bg-white">
        {student ? <IdCard school={school} student={student} accent={accent} session={session} /> : <p className="text-muted">শিক্ষার্থী আইডি দিয়ে খুঁজুন।</p>}
      </div>
    </div>
  );
}
