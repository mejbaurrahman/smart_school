"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { BackLink, BottomBar, TopBar } from "@/components/mobile/Shell";
import { saveRollCall, type RollCallState } from "@/lib/actions/attendance";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const LOOK = [
  { key: "present", label: "উপস্থিত", bg: "#DCFCE7", fg: "#166534" },
  { key: "absent", label: "অনুপস্থিত", bg: "#FEE2E2", fg: "#991B1B" },
  { key: "late", label: "দেরিতে", bg: "#FEF3C7", fg: "#92400E" },
] as const;
const IDX: Record<string, number> = { present: 0, absent: 1, late: 2, leave: 0 };

export type RollStudent = { id: string; name: string; roll: number | null; status: string | null };

export function RollCall({
  classLevel,
  section,
  label,
  day,
  dayLabel,
  students,
  sections,
}: {
  classLevel: number;
  section: string;
  label: string;
  day: string;
  dayLabel: string;
  students: RollStudent[];
  sections: { key: string; label: string; href: string }[];
}) {
  const [st, setSt] = useState<number[]>(() => students.map((s) => IDX[s.status ?? "present"] ?? 0));
  const [state, run, pending] = useActionState<RollCallState, FormData>(saveRollCall.bind(null, classLevel, section, day), {});
  const [dirty, setDirty] = useState(false);
  const count = (v: number) => toBn(st.filter((x) => x === v).length);
  const already = students.some((s) => s.status);

  function cycle(i: number) {
    setSt((s) => s.map((x, k) => (k === i ? (x + 1) % 3 : x)));
    setDirty(true);
  }

  return (
    <form action={(f) => { setDirty(false); run(f); }} className="flex flex-1 flex-col">
      <TopBar>
        <div className="flex items-center gap-3">
          <BackLink href="/teacher" onCanvas={false} />
          <div className="flex-1">
            <h1 className="text-xl font-bold">হাজিরা — {label}</h1>
            <div className="text-[13px] text-muted">
              {dayLabel}
              {already && " · আগে নেওয়া হয়েছে"}
            </div>
          </div>
        </div>
        {sections.length > 1 && (
          <nav aria-label="শ্রেণি বাছাই" className="flex gap-2 overflow-x-auto pb-0.5">
            {sections.map((s) => (
              <Link
                key={s.key}
                href={s.href}
                aria-current={s.key === `${classLevel}|${section}` ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-2 text-sm font-semibold",
                  s.key === `${classLevel}|${section}` ? "border-teacher bg-teacher text-white hover:text-white" : "border-line-strong bg-white text-ink hover:text-ink",
                )}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="grid grid-cols-3 gap-2" aria-live="polite">
          {LOOK.map((l, v) => (
            <div key={l.label} className="rounded-xl p-2 text-center" style={{ background: l.bg, color: l.fg }}>
              <div className="font-display text-xl font-extrabold">{count(v)}</div>
              <div className="text-xs">{l.label}</div>
            </div>
          ))}
        </div>
      </TopBar>

      <main className="flex flex-1 flex-col gap-2 px-4 py-3">
        {students.length === 0 ? (
          <p className="text-[15px] text-muted">এই শ্রেণিতে কোনো শিক্ষার্থী নেই।</p>
        ) : (
          <p className="text-[13px] text-muted">নামের ঘরে চাপলে অবস্থা বদলাবে</p>
        )}
        {students.map((s, i) => {
          const l = LOOK[st[i]];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => cycle(i)}
              aria-label={`রোল ${toBn(s.roll ?? i + 1)}, ${s.name}: ${l.label}। বদলাতে চাপুন`}
              className="flex min-h-14 items-center gap-3 rounded-[14px] border border-line bg-white px-3 py-2.5 text-left hover:border-line-strong"
            >
              <input type="hidden" name={`s.${s.id}`} value={l.key} />
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-canvas text-sm font-bold text-muted">
                {toBn(s.roll ?? i + 1)}
              </span>
              <span className="flex-1 text-[15px] font-semibold text-ink">{s.name}</span>
              <span className="rounded-full px-3 py-1.5 text-[13px] font-bold" style={{ background: l.bg, color: l.fg }}>
                {l.label}
              </span>
            </button>
          );
        })}
      </main>

      <BottomBar className="flex flex-col gap-2">
        {state.error && (
          <p role="alert" className="m-0 text-center text-sm font-semibold text-[#B91C1C]">
            {state.error}
          </p>
        )}
        {state.ok && !dirty ? (
          <div role="status" className="flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] bg-success-soft px-3 text-center font-bold text-[#166534]">
            {state.ok}
          </div>
        ) : (
          <button
            type="submit"
            disabled={pending || students.length === 0}
            className="h-[54px] w-full rounded-[14px] bg-teacher text-base font-bold text-white hover:bg-[#115E59] disabled:opacity-60"
          >
            {pending ? "সংরক্ষণ হচ্ছে…" : already ? "হাজিরা আপডেট করুন" : "হাজিরা জমা দিন"}
          </button>
        )}
      </BottomBar>
    </form>
  );
}
