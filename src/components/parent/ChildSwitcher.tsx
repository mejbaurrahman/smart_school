"use client";

import { chooseChild } from "@/lib/actions/guardian";

/** Pick which child the parent app shows (only rendered when there is more than one). */
export function ChildSwitcher({ kids, current }: { kids: { id: string; label: string }[]; current: string }) {
  return (
    <form action={chooseChild}>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <span className="shrink-0 text-muted">সন্তান:</span>
        <select
          name="child"
          defaultValue={current}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 font-sans text-[15px] font-semibold text-ink"
        >
          {kids.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </label>
      <noscript>
        <button type="submit">দেখুন</button>
      </noscript>
    </form>
  );
}
