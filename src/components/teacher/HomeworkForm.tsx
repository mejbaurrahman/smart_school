"use client";

import { useState, type FormEvent } from "react";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/admin/ui";
import { toBn } from "@/lib/bn";

const PAST = [
  { title: "অনুশীলনী ৫.১", done: 36, of: 40, color: "#16A34A" },
  { title: "জ্যামিতি চিত্র অঙ্কন", done: 28, of: 40, color: "#F59E0B" },
];

export function HomeworkForm() {
  const [sent, setSent] = useState(false);
  const [files, setFiles] = useState<string[]>(["অনুশীলনী_৫.২.pdf"]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <section className="flex flex-col gap-3.5 rounded-[20px] bg-white p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <SelectField label="শ্রেণি" options={["৭ম (ক)", "৮ম (খ)", "৯ম (বিজ্ঞান)"]} className="[&_select]:min-h-12 [&_select]:py-0" />
          <SelectField label="বিষয়" options={["গণিত", "উচ্চতর গণিত"]} className="[&_select]:min-h-12 [&_select]:py-0" />
        </div>
        <TextField label="শিরোনাম" defaultValue="অনুশীলনী ৫.২ — সমাধান কর" required />
        <TextAreaField
          label="নির্দেশনা"
          rows={2}
          className="[&_textarea]:resize-none"
          defaultValue="১ থেকে ৮ নম্বর প্রশ্ন খাতায় সমাধান করে ছবি তুলে জমা দাও।"
        />
        <TextField label="জমার শেষ সময়" defaultValue="১৩ ডিসেম্বর, রাত ৯:০০" />
        <div className="flex flex-wrap gap-2">
          {files.map((f) => (
            <span key={f} className="flex items-center gap-2 rounded-[10px] bg-canvas px-3 py-2 text-sm">
              <Icon name="file" size={16} className="text-muted" />
              {f}
            </span>
          ))}
          <label className="flex min-h-10 cursor-pointer items-center rounded-[10px] border border-dashed border-dropzone bg-white px-3 text-sm font-semibold text-teacher focus-within:ring-2 focus-within:ring-teacher/30">
            + ফাইল যোগ
            <input
              type="file"
              multiple
              className="sr-only"
              onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? [], (x) => x.name)])}
            />
          </label>
        </div>
        <label className="flex items-center justify-between gap-3 text-[15px] font-semibold">
          অভিভাবককেও নোটিফিকেশন পাঠান
          <input type="checkbox" defaultChecked className="size-[22px] accent-teacher" />
        </label>
      </section>

      <section className="flex flex-col gap-2.5 rounded-[20px] bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">আগের হোমওয়ার্ক</h2>
          <span className="text-[13px] text-muted">জমা</span>
        </div>
        {PAST.map((p) => (
          <div key={p.title} className="flex items-center gap-2.5">
            <span className="flex-1 text-sm">{p.title}</span>
            <div className="w-[90px]">
              <ProgressBar value={(p.done / p.of) * 100} label={`${p.title}: জমা`} color={p.color} thickness={6} />
            </div>
            <span className="w-11 text-right text-[13px] font-semibold">
              {toBn(p.done)}/{toBn(p.of)}
            </span>
          </div>
        ))}
      </section>

      {sent ? (
        <p role="status" className="flex min-h-[54px] items-center justify-center rounded-[14px] bg-success-soft px-3 text-center font-bold text-[#166534]">
          হোমওয়ার্ক পাঠানো হয়েছে
        </p>
      ) : (
        <button type="submit" className="h-[54px] shrink-0 rounded-[14px] bg-teacher text-base font-bold text-white hover:bg-[#115E59]">
          হোমওয়ার্ক পাঠান
        </button>
      )}
    </form>
  );
}
