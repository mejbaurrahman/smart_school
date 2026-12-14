"use client";

import { useState } from "react";
import { Badge, Panel } from "@/components/admin/ui";
import { SelectField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { SwitchTrack } from "@/components/ui/Switch";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { useSchool } from "@/components/school/SchoolProvider";
import { joinParts } from "@/lib/text";
import { STUDENTS } from "../sample-data";

const EXAMS = [
  ["১৫ ডিসে", "বাংলা"],
  ["১৭ ডিসে", "ইংরেজি"],
  ["২০ ডিসে", "গণিত"],
  ["২২ ডিসে", "বিজ্ঞান"],
  ["২৪ ডিসে", "ডিজিটাল প্রযুক্তি"],
];

export function AdmitCards() {
  const SCHOOL = useSchool();
  const [holdOnDues, setHoldOnDues] = useState(true);
  const [selected, setSelected] = useState("SS-2022-0418");
  const student = STUDENTS.find((s) => s.id === selected)!;
  const blocked = (fee: string) => holdOnDues && fee === "due";

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex flex-[1_1_340px] flex-col gap-4">
        <div className="flex flex-wrap gap-2.5">
          <SelectField compact label="শ্রেণি" defaultValue="৭ম" options={CLASS_LABELS} className="flex-[1_1_120px]" />
          <SelectField compact label="শাখা" options={["ক", "খ", "গ"]} className="flex-[1_1_120px]" />
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={holdOnDues}
          onClick={() => setHoldOnDues((v) => !v)}
          className="flex items-center gap-3 rounded-[14px] border-0 bg-warn-soft p-3.5 text-left font-sans text-warn-ink"
        >
          <SwitchTrack on={holdOnDues} />
          <span className="text-sm leading-normal">
            <b>ফি বকেয়া থাকলে কার্ড আটকে রাখুন</b>
            <br />
            {holdOnDues
              ? "চালু: বকেয়া পরিশোধ হলে কার্ড স্বয়ংক্রিয়ভাবে খুলে যাবে।"
              : "বন্ধ: সবার কার্ড একসাথে প্রকাশ হবে।"}
          </span>
        </button>
        <ul className="m-0 list-none p-0">
          {STUDENTS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === selected}
                onClick={() => setSelected(s.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 border-0 border-b border-solid border-divider bg-transparent px-1 py-2.5 text-left font-sans text-[15px] text-ink",
                  s.id === selected && "bg-brand-soft",
                )}
              >
                <span className="w-7 font-semibold text-muted">{s.roll}</span>
                <span className="flex-1 font-semibold">{s.name}</span>
                {blocked(s.fee) ? <Badge tone="danger">ফি বকেয়া — আটকে</Badge> : <Badge tone="success">প্রস্তুত</Badge>}
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="flex min-w-0 flex-[999_1_620px] justify-center rounded-3xl bg-[#E9ECF5] px-5 py-8">
        <article
          aria-label="প্রবেশপত্রের নমুনা"
          className="relative box-border flex w-full max-w-[640px] flex-col gap-[18px] rounded-2xl border-t-8 border-brand bg-white p-7 shadow-[0_16px_40px_rgba(16,25,53,.14)]"
        >
          {blocked(student.fee) && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/80">
              <span className="rounded-xl bg-[#FEE2E2] px-4 py-2.5 font-semibold text-[#991B1B]">
                ফি বকেয়া — প্রবেশপত্র আটকে আছে
              </span>
            </div>
          )}
          <header className="flex items-center gap-3.5 border-b-2 border-ink pb-3.5">
            <span className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-brand text-white">
              <Icon name="graduation" size={28} />
            </span>
            <div className="flex-1">
              <div className="font-display text-2xl font-extrabold">{SCHOOL.name}</div>
              <div className="text-[13px] text-muted">
                {joinParts([SCHOOL.address, SCHOOL.eiin && `EIIN: ${SCHOOL.eiin}`])}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-extrabold text-brand">প্রবেশপত্র</div>
              <div className="text-[13px]">বার্ষিক পরীক্ষা ২০২৬</div>
            </div>
          </header>
          <div className="flex flex-wrap gap-5">
            <PictureSlot label="শিক্ষার্থীর ছবি" className="h-[132px] w-[110px] rounded-xl text-xs" />
            <dl className="m-0 grid flex-[1_1_240px] grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {[
                ["নাম", student.name],
                ["শিক্ষার্থী আইডি", toBn(student.id)],
                ["শ্রেণি ও শাখা", `${student.cls} (${student.section})`],
                ["রোল", student.roll],
                ["পরীক্ষার কক্ষ", "২০৪ · বেঞ্চ ৬"],
                ["প্রবেশপত্র নম্বর", `ADM-২৬-০৭${student.roll}`],
              ].map(([k, v], i) => (
                <div key={k}>
                  <dt className="text-muted">{k}</dt>
                  <dd className={cn("m-0 font-bold", i === 0 && "text-base")}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-wrap items-end gap-5">
            <div className="min-w-0 flex-[1_1_280px]">
              <div className="mb-1 text-sm font-bold">পরীক্ষার সময়সূচি</div>
              {EXAMS.map(([d, s]) => (
                <div key={d} className="flex justify-between border-b border-dashed border-line-strong py-1.5 text-[13px]">
                  <span>{d}</span>
                  <b>{s}</b>
                  <span className="text-muted">১০:০০</span>
                </div>
              ))}
            </div>
            <ul className="m-0 flex-[1_1_200px] list-none p-0 text-xs leading-relaxed text-muted">
              <li>• পরীক্ষা শুরুর ৩০ মিনিট আগে উপস্থিত থাকতে হবে।</li>
              <li>• মোবাইল ফোন নিয়ে প্রবেশ নিষেধ।</li>
              <li>• প্রবেশপত্র ছাড়া পরীক্ষা দেওয়া যাবে না।</li>
            </ul>
          </div>
          <footer className="flex justify-between gap-5 pt-6 text-[13px] text-muted">
            <div className="w-40 border-t border-ink pt-1.5 text-center">শ্রেণি শিক্ষক</div>
            <div className="w-40 border-t border-ink pt-1.5 text-center">প্রধান শিক্ষক</div>
          </footer>
        </article>
      </div>
    </div>
  );
}
