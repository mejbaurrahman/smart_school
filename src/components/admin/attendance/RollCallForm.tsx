"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { saveRollCall, type RollCallState } from "@/lib/actions/attendance";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const OPTIONS = [
  { v: "present", label: "উপস্থিত", on: "border-[#16A34A] bg-success-soft text-[#166534]" },
  { v: "absent", label: "অনুপস্থিত", on: "border-[#DC2626] bg-danger-soft text-[#991B1B]" },
  { v: "late", label: "দেরিতে", on: "border-[#D97706] bg-warn-soft text-[#92400E]" },
  { v: "leave", label: "ছুটি", on: "border-muted bg-canvas text-body" },
] as const;

type Row = { id: string; name: string; roll: number | null; status: string | null };

export function RollCallForm({ classLevel, section, day, students }: { classLevel: number; section: string; day: string; students: Row[] }) {
  const [state, action, pending] = useActionState<RollCallState, FormData>(saveRollCall.bind(null, classLevel, section, day), {});
  const [marks, setMarks] = useState<Record<string, string>>(() => Object.fromEntries(students.map((s) => [s.id, s.status ?? "present"])));
  const counts = OPTIONS.map((o) => Object.values(marks).filter((m) => m === o.v).length);
  const unmarked = students.filter((s) => !s.status).length;

  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span aria-live="polite">
          {OPTIONS.map((o, i) => `${o.label} ${toBn(counts[i])}`).join(" · ")}
          {unmarked > 0 && <span className="text-muted"> · আগে সংরক্ষিত নয়: {toBn(unmarked)} জন</span>}
        </span>
        <button type="button" className="font-semibold text-brand-strong" onClick={() => setMarks(Object.fromEntries(students.map((s) => [s.id, "present"])))}>
          সবাই উপস্থিত
        </button>
      </div>
      <ul className="flex flex-col gap-2">
        {students.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-3 py-2">
            <span className="w-8 text-sm font-bold text-muted">{s.roll === null ? "—" : toBn(s.roll)}</span>
            <span className="min-w-[140px] flex-1 font-semibold">{s.name}</span>
            <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
              <legend className="sr-only">{s.name}</legend>
              {OPTIONS.map((o) => (
                <label
                  key={o.v}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-sm font-semibold focus-within:ring-2 focus-within:ring-brand/30",
                    marks[s.id] === o.v ? o.on : "border-line-strong bg-white text-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={`s.${s.id}`}
                    value={o.v}
                    checked={marks[s.id] === o.v}
                    onChange={() => setMarks((m) => ({ ...m, [s.id]: o.v }))}
                    className="sr-only"
                  />
                  {o.label}
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "সংরক্ষণ হচ্ছে…" : "হাজিরা সংরক্ষণ করুন"}
        </Button>
        {state.ok && !pending && <span role="status" className="text-sm font-semibold text-success">{state.ok}</span>}
        {state.error && <span role="alert" className="text-sm font-semibold text-[#B91C1C]">{state.error}</span>}
      </div>
    </form>
  );
}
