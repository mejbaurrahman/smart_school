"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { QrCode } from "@/components/ui/QrCode";
import { useSchool } from "@/components/school/SchoolProvider";

const SWATCHES = [
  { color: "#4F46E5", name: "নীল" },
  { color: "#0F766E", name: "সবুজ" },
  { color: "#B91C1C", name: "লাল" },
  { color: "#101935", name: "গাঢ় নীল" },
];

const STUDENT = {
  id: "SS-2022-0418",
  idBn: "SS-২০২২-০৪১৮",
  name: "রাফি আহমেদ",
  nameEn: "Rafi Ahmed",
  cls: "৭ম (ক)",
  roll: "১২",
  blood: "B+",
  guardianPhone: "০১৭১৫-XXXXXX",
};

const card = "flex h-[516px] w-[324px] flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_16px_40px_rgba(16,25,53,.16)]";

export function IdCardDesigner() {
  const SCHOOL = useSchool();
  const [swatch, setSwatch] = useState(0);
  const accent = SWATCHES[swatch].color;

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex flex-[1_1_280px] flex-col gap-[18px]">
        <h2 className="text-lg">কার্ড সেটিং</h2>
        <TextField compact label="শিক্ষার্থী" defaultValue={`${STUDENT.name} — ${STUDENT.idBn}`} />
        <SelectField compact label="শিক্ষাবর্ষ" options={["২০২৭", "২০২৬"]} />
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
        <div className="rounded-[14px] bg-canvas px-4 py-3.5 text-sm leading-[1.7] text-body">
          QR কোডে থাকে শুধু শিক্ষার্থী আইডি। স্ক্যান করলে সিস্টেম থেকে তথ্য আসে, তাই কার্ড হারালে পুরোনো QR বন্ধ করে নতুন কার্ড দেওয়া যায়।
        </div>
      </Panel>

      <div className="flex min-w-0 flex-[999_1_700px] flex-wrap justify-center gap-7 rounded-3xl bg-[#E9ECF5] px-5 py-9">
        {/* Front */}
        <div className={card} aria-label="কার্ডের সামনের দিক">
          <div className="flex items-center gap-2.5 px-5 pb-16 pt-5 text-white" style={{ background: accent }}>
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-white/20">
              <Icon name="graduation" size={20} />
            </span>
            <div>
              <div className="font-display text-lg font-extrabold leading-[1.1]">{SCHOOL.name}</div>
              <div className="text-[11px] opacity-85">শিক্ষার্থী পরিচয়পত্র · ২০২৭</div>
            </div>
          </div>
          <div className="mx-auto -mt-12 box-border size-[104px] overflow-hidden rounded-3xl border-[5px] border-white">
            <PictureSlot label="ছবি" className="size-full text-[11px]" />
          </div>
          <div className="px-5 pt-3 text-center">
            <div className="font-display text-[22px] font-extrabold">{STUDENT.name}</div>
            <div className="text-[13px] text-muted">{STUDENT.nameEn}</div>
          </div>
          <dl className="m-0 grid grid-cols-2 gap-x-3.5 gap-y-2.5 px-6 py-4 text-[13px]">
            {[
              ["শ্রেণি", STUDENT.cls],
              ["রোল", STUDENT.roll],
              ["আইডি", STUDENT.idBn],
              ["রক্তের গ্রুপ", STUDENT.blood],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="m-0 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex items-center justify-between border-t border-dashed border-line-strong px-6 py-3 text-xs text-muted">
            <span>মেয়াদ: ৩১ ডিসেম্বর ২০২৭</span>
            <span className="font-display italic text-ink">প্রধান শিক্ষক</span>
          </div>
        </div>

        {/* Back */}
        <div className={`${card} box-border items-center gap-4 px-6 pt-7`} aria-label="কার্ডের পেছনের দিক">
          <div className="text-center text-[13px] text-muted">হাজিরা · লাইব্রেরি · বাস — স্ক্যান করুন</div>
          <div className="rounded-2xl border-2 p-2.5" style={{ borderColor: accent }}>
            <QrCode value={STUDENT.id} label="শিক্ষার্থীর QR কোড" />
          </div>
          <div className="font-bold tracking-[1px]">{STUDENT.id}</div>
          <div className="flex w-full flex-col gap-1.5 border-t border-divider pt-3.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-muted">জরুরি যোগাযোগ</span>
              <b>{STUDENT.guardianPhone}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">স্কুল</span>
              <b>{SCHOOL.phone}</b>
            </div>
          </div>
          <div className="mt-auto text-center text-[11px] leading-normal text-muted">
            কার্ডটি কেউ পেলে অনুগ্রহ করে স্কুল অফিসে জমা দিন।
            <br />
            {SCHOOL.address}
          </div>
          <div className="h-2.5 w-[calc(100%+48px)] shrink-0" style={{ background: accent }} />
        </div>
      </div>
    </div>
  );
}
