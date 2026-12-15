"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSchool } from "@/components/school/SchoolProvider";
import { bnTime } from "@/lib/academic";
import { kioskScan, type KioskState } from "@/lib/actions/kiosk";
import { toBn } from "@/lib/bn";
import { bnLongDate, nowTime, todayISO } from "@/lib/dates";

const TONE = {
  present: { bg: "#DCFCE7", fg: "#166534" },
  late: { bg: "#FEF3C7", fg: "#92400E" },
  out: { bg: "#E0E7FF", fg: "#3730A3" },
  staff: { bg: "#CCFBF1", fg: "#115E59" },
  error: { bg: "#FEE2E2", fg: "#991B1B" },
};

function useClock() {
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => {
    setT(new Date());
    const id = setInterval(() => setT(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function GateKiosk({ initialCount, lateAfter }: { initialCount: number; lateAfter: string }) {
  const SCHOOL = useSchool();
  const [state, run, pending] = useActionState<KioskState, FormData>(kioskScan, {});
  const [shown, setShown] = useState<number | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const now = useClock();

  // Keep the result on screen for a few seconds, then go back to waiting.
  useEffect(() => {
    if (!state.at) return;
    setShown(state.at);
    input.current?.focus();
    const id = setTimeout(() => setShown(undefined), 6000);
    return () => clearTimeout(id);
  }, [state.at]);

  const r = shown && state.at === shown ? state.result : undefined;
  let view: { init: string; name: string; sub: string; status: string; note: string; tone: (typeof TONE)[keyof typeof TONE] } | null = null;
  if (r && !r.ok) {
    view = { init: "!", name: "আইডি চেনা যায়নি", sub: "", status: "আবার চেষ্টা করুন", note: "কার্ড সোজা করে ধরুন বা আইডি আবার লিখুন", tone: TONE.error };
  } else if (r && r.ok) {
    const t = bnTime(r.time);
    const status =
      r.event === "out" ? `বিদায়! প্রস্থান ${t}` : r.event === "repeat" ? `আগেই রেকর্ড হয়েছে — ${t}` : r.status === "late" ? `দেরিতে — ${t}` : `স্বাগতম! উপস্থিত ${t}`;
    const tone = r.event === "out" || r.event === "repeat" ? TONE.out : r.kind === "staff" ? TONE.staff : r.status === "late" ? TONE.late : TONE.present;
    const note = r.kind === "student" ? "অভিভাবকের অ্যাপে হাজিরা দেখা যাবে" : "শিক্ষকের হাজিরা প্রধান শিক্ষকের ড্যাশবোর্ডে যুক্ত হয়েছে";
    view = { init: r.name.slice(0, 2), name: r.name, sub: r.sub, status, note, tone };
  }

  return (
    <div className="flex min-h-dvh flex-col gap-9 bg-kiosk p-6 text-white sm:p-9 md:flex-row">
      <aside className="flex flex-col gap-[18px] md:w-[300px] md:shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-brand">
            <Icon name="graduation" size={26} />
          </span>
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold">{SCHOOL.name}</h1>
            <div className="text-[13px] text-kiosk-muted">গেট হাজিরা</div>
          </div>
        </div>
        <div className="md:mt-5">
          <div className="font-display text-[76px] leading-none font-extrabold" suppressHydrationWarning>
            {now ? bnTime(nowTime(now)) : "—"}
          </div>
          <div className="text-lg text-kiosk-muted" suppressHydrationWarning>
            {now ? bnLongDate(todayISO(now)) : ""}
          </div>
        </div>
        <div className="flex flex-col gap-2.5 md:mt-auto">
          <div className="flex justify-between rounded-[14px] bg-kiosk-panel px-4 py-3">
            <span className="text-kiosk-muted">আজ প্রবেশ</span>
            <b>{toBn(state.count ?? initialCount)} জন</b>
          </div>
          <div className="flex justify-between rounded-[14px] bg-kiosk-panel px-4 py-3">
            <span className="text-kiosk-muted">দেরির সময় শুরু</span>
            <b>{bnTime(lateAfter)}</b>
          </div>
          <div className="flex items-center gap-2 text-[13px] text-[#86EFAC]">
            <span className="size-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            সার্ভারের সাথে সংযুক্ত
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center gap-[22px] rounded-[28px] bg-kiosk-panel p-7 text-center">
        <div aria-live="assertive" className="flex flex-col items-center">
          {view ? (
            <div className="flex flex-col items-center gap-4">
              <div
                className="flex size-[120px] items-center justify-center rounded-[32px] font-display text-[52px] font-extrabold"
                style={{ background: view.tone.bg, color: view.tone.fg }}
                aria-hidden="true"
              >
                {view.init}
              </div>
              <h2 className="text-[38px] leading-tight font-extrabold">{view.name}</h2>
              {view.sub && <div className="text-lg text-kiosk-muted">{view.sub}</div>}
              <div className="rounded-full px-[22px] py-2.5 text-xl font-bold" style={{ background: view.tone.bg, color: view.tone.fg }}>
                {view.status}
              </div>
              <div className="text-[15px] text-kiosk-muted">{view.note}</div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-[22px]">
              <div className="flex size-[180px] items-center justify-center rounded-full border-[3px] border-brand bg-[#1E2A55] text-[#A5B4FC]">
                <Icon name="thumbprint" size={110} strokeWidth={1.4} />
              </div>
              <h2 className="text-[34px] font-bold">আইডি কার্ড স্ক্যান করুন</h2>
              <div className="text-[17px] text-kiosk-muted">শিক্ষার্থী ও শিক্ষক — উভয়ের জন্য</div>
            </div>
          )}
        </div>
        <form
          action={(f) => {
            run(f);
            if (input.current) input.current.value = "";
          }}
          className="flex w-full max-w-md gap-2"
        >
          <label htmlFor="kiosk-code" className="sr-only">
            শিক্ষার্থী আইডি বা শিক্ষক কোড
          </label>
          <input
            id="kiosk-code"
            ref={input}
            name="code"
            autoFocus
            autoComplete="off"
            placeholder="S3311260001 বা T3311260001"
            className="h-[52px] min-w-0 flex-1 rounded-[14px] border border-[#3B4468] bg-[#1E2A55] px-4 font-mono text-lg text-white placeholder:text-[#7C86B0] focus:border-[#C7D2FE] focus:outline-none"
          />
          <button
            type="submit"
            disabled={pending}
            className="h-[52px] rounded-[14px] border border-[#3B4468] bg-transparent px-[22px] text-[15px] font-semibold text-[#C7D2FE] hover:border-[#C7D2FE]"
          >
            রেকর্ড
          </button>
        </form>
      </main>
    </div>
  );
}
