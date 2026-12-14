import type { Metadata } from "next";
import Link from "next/link";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "পরীক্ষা ও এডমিট কার্ড" };

const INFO = [
  { k: "শ্রেণি", v: "৭ম (ক)" },
  { k: "রোল", v: "১২" },
  { k: "কক্ষ", v: "২০৪" },
  { k: "বেঞ্চ", v: "৬" },
];

const ROUTINE = [
  { d: "১৫ ডিসে", s: "বাংলা", t: "১০:০০–১:০০" },
  { d: "১৭ ডিসে", s: "ইংরেজি", t: "১০:০০–১:০০" },
  { d: "২০ ডিসে", s: "গণিত", t: "১০:০০–১:০০" },
  { d: "২২ ডিসে", s: "বিজ্ঞান", t: "১০:০০–১:০০" },
  { d: "২৪ ডিসে", s: "ডিজিটাল প্রযুক্তি", t: "১০:০০–১২:০০" },
];

export default function AdmitPage() {
  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/app" title="পরীক্ষা ও এডমিট কার্ড" />

      <section aria-label="প্রবেশপত্র" className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(16,25,53,.08)]">
        <div className="flex items-center justify-between bg-brand px-4 py-3.5 text-white">
          <div>
            <h2 className="text-lg font-extrabold">প্রবেশপত্র</h2>
            <div className="text-xs text-on-brand">বার্ষিক পরীক্ষা ২০২৬</div>
          </div>
          <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-[#166534]">প্রস্তুত</span>
        </div>
        <div className="flex gap-3.5 px-4 py-3.5">
          <PictureSlot label="ছবি" className="h-[88px] w-[72px] rounded-xl text-[11px] font-normal" />
          <dl className="grid flex-1 grid-cols-2 gap-x-2.5 gap-y-1.5 text-[13px]">
            <div className="col-span-2">
              <dt className="text-muted">নাম</dt>
              <dd className="text-[15px] font-bold">রাফি আহমেদ</dd>
            </div>
            {INFO.map((i) => (
              <div key={i.k}>
                <dt className="text-muted">{i.k}</dt>
                <dd className="font-bold">{i.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex gap-2 px-4 pb-4">
          <a
            href="#"
            className="flex h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink text-sm font-semibold text-white hover:text-white"
          >
            <Icon name="download" size={18} />
            PDF ডাউনলোড
          </a>
          <a
            href="#"
            className="flex h-[46px] flex-1 items-center justify-center rounded-xl border border-line-strong bg-white text-sm font-semibold text-ink hover:text-ink"
          >
            শেয়ার করুন
          </a>
        </div>
      </section>

      <section className="flex flex-col gap-0.5 rounded-[20px] bg-white px-4 py-3.5">
        <h2 className="mb-1.5 text-base font-bold">পরীক্ষার রুটিন</h2>
        <ol>
          {ROUTINE.map((r, i) => (
            <li key={r.d} className="flex items-center gap-3 border-b border-divider py-2 last:border-0">
              <span
                className={cn(
                  "w-[52px] rounded-[10px] py-1 text-center text-[13px] font-bold",
                  i === 0 ? "bg-brand-soft text-[#3730A3]" : "bg-canvas",
                )}
              >
                {r.d}
              </span>
              <span className="flex-1 font-semibold">{r.s}</span>
              <span className="text-[13px] text-muted">{r.t}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="rounded-2xl bg-warn-soft px-3.5 py-3 text-[13px] leading-relaxed text-warn-ink">
        ফি বকেয়া থাকলে এডমিট কার্ড আটকে থাকে।{" "}
        <Link href="/app/fee" className="font-bold text-[#92400E] hover:text-warn-ink">
          এখনই ফি পরিশোধ করুন →
        </Link>
      </p>
    </ScreenBody>
  );
}
