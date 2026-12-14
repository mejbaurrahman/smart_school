"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { toBn } from "@/lib/bn";
import { useSchool } from "@/components/school/SchoolProvider";

// Sample scans cycled by the demo button.
const SCANS = [
  { n: "রাফি আহমেদ", init: "রা", sub: "শিক্ষার্থী · ৭ম (ক) · রোল ১২", status: "স্বাগতম! উপস্থিত ৭:৫২", note: "অভিভাবকের অ্যাপে বার্তা পাঠানো হয়েছে", bg: "#DCFCE7", fg: "#166534", t: "৭:৫২" },
  { n: "নুসরাত জাহান", init: "নু", sub: "শিক্ষার্থী · ১০ম (ক) · রোল ৪", status: "দেরিতে — ৮:০৬", note: "অভিভাবককে দেরির বার্তা পাঠানো হয়েছে", bg: "#FEF3C7", fg: "#92400E", t: "৮:০৬" },
  { n: "রবিউল ইসলাম", init: "র", sub: "শিক্ষক · ইংরেজি", status: "প্রবেশ রেকর্ড হয়েছে — ৮:১২", note: "শিক্ষকের হাজিরা প্রধান শিক্ষকের ড্যাশবোর্ডে যুক্ত হয়েছে", bg: "#CCFBF1", fg: "#115E59", t: "৮:১২" },
  { n: "মিলেনি", init: "!", sub: "আঙুলের ছাপ চেনা যায়নি", status: "আবার চেষ্টা করুন", note: "আঙুল পরিষ্কার করে সোজা করে রাখুন", bg: "#FEE2E2", fg: "#991B1B", t: "৮:১২" },
];

export function GateKiosk() {
  const SCHOOL = useSchool();
  const [i, setI] = useState(-1);
  const r = i >= 0 ? SCANS[i] : null;
  const count = 612 + Math.max(0, Math.min(i + 1, 3));

  return (
    <div className="flex min-h-dvh flex-col gap-9 bg-kiosk p-6 text-white sm:p-9 md:flex-row">
      <aside className="flex flex-col gap-[18px] md:w-[300px] md:shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-brand">
            <Icon name="graduation" size={26} />
          </span>
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold">{SCHOOL.name}</h1>
            <div className="text-[13px] text-kiosk-muted">মেইন গেট — ডিভাইস ১</div>
          </div>
        </div>
        <div className="md:mt-5">
          <div className="font-display text-[76px] leading-none font-extrabold">
            {r?.t ?? "৭:৫১"}
          </div>
          <div className="text-lg text-kiosk-muted">রবিবার, ১৩ ডিসেম্বর</div>
        </div>
        <div className="flex flex-col gap-2.5 md:mt-auto">
          <div className="flex justify-between rounded-[14px] bg-kiosk-panel px-4 py-3">
            <span className="text-kiosk-muted">আজ প্রবেশ</span>
            <b>{toBn(count)} জন</b>
          </div>
          <div className="flex justify-between rounded-[14px] bg-kiosk-panel px-4 py-3">
            <span className="text-kiosk-muted">দেরির সময় শুরু</span>
            <b>৮:০০</b>
          </div>
          <div className="flex items-center gap-2 text-[13px] text-[#86EFAC]">
            <span className="size-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            সার্ভারের সাথে সংযুক্ত
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center gap-[22px] rounded-[28px] bg-kiosk-panel p-7 text-center">
        <div aria-live="assertive" className="flex flex-col items-center">
          {r ? (
            <div className="flex flex-col items-center gap-4">
              <div
                className="flex size-[120px] items-center justify-center rounded-[32px] font-display text-[52px] font-extrabold"
                style={{ background: r.bg, color: r.fg }}
                aria-hidden="true"
              >
                {r.init}
              </div>
              <h2 className="text-[38px] leading-tight font-extrabold">{r.n}</h2>
              <div className="text-lg text-kiosk-muted">{r.sub}</div>
              <div className="rounded-full px-[22px] py-2.5 text-xl font-bold" style={{ background: r.bg, color: r.fg }}>
                {r.status}
              </div>
              <div className="text-[15px] text-kiosk-muted">{r.note}</div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-[22px]">
              <div className="flex size-[180px] items-center justify-center rounded-full border-[3px] border-brand bg-[#1E2A55] text-[#A5B4FC]">
                <Icon name="thumbprint" size={110} strokeWidth={1.4} />
              </div>
              <h2 className="text-[34px] font-bold">সেন্সরে আঙুল রাখুন</h2>
              <div className="text-[17px] text-kiosk-muted">শিক্ষার্থী ও শিক্ষক — উভয়ের জন্য</div>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setI(i >= 3 ? -1 : i + 1)}
          className="h-[52px] rounded-[14px] border border-[#3B4468] bg-transparent px-[22px] text-[15px] font-semibold text-[#C7D2FE] hover:border-[#C7D2FE]"
        >
          ডেমো: আঙুল রাখার অনুকরণ ({i < 0 ? "শুরু" : `${toBn(i + 1)}/৪`})
        </button>
      </main>
    </div>
  );
}
