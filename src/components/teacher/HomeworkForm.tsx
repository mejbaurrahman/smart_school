"use client";

import { useActionState, useState } from "react";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { addHomework, type TeacherFormState } from "@/lib/actions/teacher";

const sel = "box-border min-h-12 w-full rounded-xl border border-line-strong bg-white px-3 font-sans text-[15px] text-ink";

/** Give homework to one of the teacher's class-sections; it shows in guardians' app. */
export function HomeworkForm({ classes }: { classes: { key: string; label: string; subjects: string[] }[] }) {
  const [state, run, pending] = useActionState<TeacherFormState, FormData>(addHomework, {});
  const [cls, setCls] = useState(classes[0]?.key ?? "");
  const subjects = classes.find((c) => c.key === cls)?.subjects ?? [];

  return (
    <form action={run} className="flex flex-col gap-3.5" key={state.ok ? "sent" : "form"}>
      <section className="flex flex-col gap-3.5 rounded-[20px] bg-white p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
            শ্রেণি
            <select name="class" value={cls} onChange={(e) => setCls(e.target.value)} className={sel}>
              {classes.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          {subjects.length > 0 ? (
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
              বিষয়
              <select name="subject" className={sel}>
                {subjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          ) : (
            <TextField label="বিষয়" name="subject" required />
          )}
        </div>
        <TextField label="শিরোনাম" name="title" placeholder="যেমন: অনুশীলনী ৫.২ — সমাধান কর" required maxLength={200} />
        <TextAreaField label="নির্দেশনা" name="body" rows={3} className="[&_textarea]:resize-none" />
        <TextField label="জমার শেষ সময়" name="due" type="datetime-local" />
        <label className="flex items-center justify-between gap-3 text-[15px] font-semibold">
          অভিভাবকের অ্যাপে দেখান
          <input type="checkbox" name="notify" defaultChecked className="size-[22px] accent-teacher" />
        </label>
      </section>
      {state.error && (
        <p role="alert" className="m-0 text-sm font-semibold text-[#B91C1C]">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="m-0 rounded-[14px] bg-success-soft px-3 py-3 text-center font-bold text-[#166534]">
          {state.ok}
        </p>
      )}
      <button type="submit" disabled={pending || classes.length === 0} className="h-[54px] shrink-0 rounded-[14px] bg-teacher text-base font-bold text-white hover:bg-[#115E59] disabled:opacity-60">
        {pending ? "পাঠানো হচ্ছে…" : "হোমওয়ার্ক পাঠান"}
      </button>
    </form>
  );
}
