"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type Kind = "student" | "teacher" | "failed";
const FEED: { name: string; sub: string; time: string; status: "সময়মতো" | "দেরিতে" | "ব্যর্থ"; kind: Kind; device: string }[] = [
  { name: "রাফি আহমেদ", sub: "শিক্ষার্থী · ৭ম (ক)", time: "৭:৫২", status: "সময়মতো", kind: "student", device: "মেইন গেট ১" },
  { name: "রবিউল ইসলাম", sub: "শিক্ষক · ইংরেজি", time: "৮:১২", status: "দেরিতে", kind: "teacher", device: "শিক্ষক কক্ষ" },
  { name: "নুসরাত জাহান", sub: "শিক্ষার্থী · ১০ম (ক)", time: "৮:০৬", status: "দেরিতে", kind: "student", device: "মেইন গেট ২" },
  { name: "নাসরিন আক্তার", sub: "শিক্ষক · বাংলা", time: "৭:৫০", status: "সময়মতো", kind: "teacher", device: "শিক্ষক কক্ষ" },
  { name: "তাহমিদ রহমান", sub: "শিক্ষার্থী · ৮ম (খ)", time: "৭:৪৯", status: "সময়মতো", kind: "student", device: "মেইন গেট ১" },
  { name: "অচেনা আঙুল", sub: "মিলেনি — আবার স্ক্যান করতে বলা হয়েছে", time: "৭:৪৮", status: "ব্যর্থ", kind: "failed", device: "মেইন গেট ২" },
  { name: "শাহানা বেগম", sub: "শিক্ষক · বিজ্ঞান", time: "৭:৪৫", status: "সময়মতো", kind: "teacher", device: "শিক্ষক কক্ষ" },
];

const STATUS_COLOR = { সময়মতো: "#166534", দেরিতে: "#B45309", ব্যর্থ: "#B91C1C" };
const ICON = {
  student: { bg: "#E0E7FF", fg: "#4338CA" },
  teacher: { bg: "#CCFBF1", fg: "#0F766E" },
  failed: { bg: "#FEE2E2", fg: "#B91C1C" },
};
const TABS: { label: string; show: (k: Kind) => boolean }[] = [
  { label: "সব", show: () => true },
  { label: "শিক্ষার্থী", show: (k) => k === "student" },
  { label: "শিক্ষক", show: (k) => k === "teacher" },
];

export function LiveScanFeed() {
  const [tab, setTab] = useState(0);
  return (
    <Panel className="flex flex-[999_1_520px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="flex items-center gap-2 text-xl">
          <span className="size-2.5 rounded-full bg-[#16A34A]" />
          লাইভ স্ক্যান
        </h2>
        <div role="tablist" className="flex gap-1.5">
          {TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={i === tab}
              onClick={() => setTab(i)}
              className={cn("h-10 rounded-[10px] px-3.5 font-sans text-sm font-semibold", i === tab ? "bg-brand text-white" : "bg-canvas text-ink")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <ul role="tabpanel" aria-live="polite" className="m-0 flex list-none flex-col gap-3 p-0">
        {FEED.filter((f) => TABS[tab].show(f.kind)).map((f) => (
          <li key={f.name + f.time} className="flex items-center gap-3 rounded-xl bg-canvas px-3 py-2.5">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: ICON[f.kind].bg, color: ICON[f.kind].fg }}
            >
              <Icon name="thumbprint" size={22} strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold">{f.name}</div>
              <div className="text-[13px] text-muted">
                {f.sub} · {f.device}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[15px] font-bold">{f.time}</div>
              <div className="text-xs font-semibold" style={{ color: STATUS_COLOR[f.status] }}>{f.status}</div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
