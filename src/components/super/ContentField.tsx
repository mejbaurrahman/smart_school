"use client";

import { useActionState } from "react";
import { saveContent, type FormState } from "@/lib/actions/super";

type State = FormState & { saved?: boolean };

/** One editable website text with its own save button. */
export function ContentField({ k, description, value, fallback, custom }: { k: string; description: string; value: string; fallback: string; custom: boolean }) {
  const [state, action, pending] = useActionState<State, FormData>(saveContent.bind(null, k), {});
  const long = fallback.length > 80;
  const id = `c-${k}`;
  return (
    <form action={action} className="flex flex-col gap-2 border-b border-divider py-4 last:border-0">
      <label htmlFor={id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-semibold text-body">
        {description}
        <code className="text-xs font-normal text-muted">{k}</code>
      </label>
      {long ? (
        <textarea id={id} name="value" defaultValue={value} rows={Math.min(10, value.split("\n").length + 3)} className="box-border w-full rounded-xl border border-line-strong bg-white px-3 py-2.5 text-[15px] leading-relaxed outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
      ) : (
        <input id={id} name="value" defaultValue={value} className="box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3 text-[15px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
      )}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="submit" disabled={pending} className="rounded-lg bg-ink px-3.5 py-1.5 font-semibold text-white disabled:opacity-50">
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ"}
        </button>
        <span className="text-muted">{custom ? "পরিবর্তিত" : "ডিফল্ট লেখা"} · খালি রেখে সংরক্ষণ করলে ডিফল্টে ফিরবে</span>
        {state.saved && !pending && <span role="status" className="font-semibold text-success">সংরক্ষিত</span>}
        {state.error && <span role="alert" className="font-semibold text-[#B91C1C]">{state.error}</span>}
      </div>
    </form>
  );
}
