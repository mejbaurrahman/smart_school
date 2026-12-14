"use client";

import { useState } from "react";
import { BackLink, BottomBar, TopBar } from "@/components/mobile/Shell";
import { Icon } from "@/components/ui/Icon";
import { toBn } from "@/lib/bn";
import { CLASS_7A } from "./data";

const LOOK = [
  { label: "উপস্থিত", bg: "#DCFCE7", fg: "#166534" },
  { label: "অনুপস্থিত", bg: "#FEE2E2", fg: "#991B1B" },
  { label: "দেরিতে", bg: "#FEF3C7", fg: "#92400E" },
] as const;

export function RollCall() {
  const [st, setSt] = useState<number[]>([0, 0, 1, 0, 0, 2, 0, 0, 0, 0]);
  const [saved, setSaved] = useState(false);
  const count = (v: number) => toBn(st.filter((x) => x === v).length);

  function cycle(i: number) {
    setSt((s) => s.map((x, k) => (k === i ? (x + 1) % 3 : x)));
    setSaved(false);
  }

  return (
    <>
      <TopBar>
        <div className="flex items-center gap-3">
          <BackLink href="/teacher" onCanvas={false} />
          <div className="flex-1">
            <h1 className="text-xl font-bold">হাজিরা — ৭ম (ক)</h1>
            <div className="text-[13px] text-muted">শনিবার, ১২ ডিসেম্বর · ১ম পিরিয়ড</div>
          </div>
          <button
            type="button"
            disabled
            title="শিগগিরই আসছে"
            aria-label="QR দিয়ে স্ক্যান"
            className="flex size-11 items-center justify-center rounded-[14px] bg-teacher-soft text-teacher disabled:cursor-not-allowed"
          >
            <Icon name="fingerprint" size={22} />
          </button>
        </div>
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
        <p className="text-[13px] text-muted">নামের ঘরে চাপলে অবস্থা বদলাবে</p>
        {CLASS_7A.map((name, i) => {
          const l = LOOK[st[i]];
          return (
            <button
              key={name}
              type="button"
              onClick={() => cycle(i)}
              aria-label={`রোল ${toBn(i + 1)}, ${name}: ${l.label}। বদলাতে চাপুন`}
              className="flex min-h-14 items-center gap-3 rounded-[14px] border border-line bg-white px-3 py-2.5 text-left hover:border-line-strong"
            >
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-canvas text-sm font-bold text-muted">
                {toBn(i + 1)}
              </span>
              <span className="flex-1 text-[15px] font-semibold text-ink">{name}</span>
              <span className="rounded-full px-3 py-1.5 text-[13px] font-bold" style={{ background: l.bg, color: l.fg }}>
                {l.label}
              </span>
            </button>
          );
        })}
      </main>

      <BottomBar>
        {saved ? (
          <div role="status" className="flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] bg-success-soft px-3 text-center font-bold text-[#166534]">
            হাজিরা সংরক্ষিত · অনুপস্থিতদের অভিভাবককে SMS গেছে
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSaved(true)}
            className="h-[54px] w-full rounded-[14px] bg-teacher text-base font-bold text-white hover:bg-[#115E59]"
          >
            হাজিরা জমা দিন
          </button>
        )}
      </BottomBar>
    </>
  );
}
