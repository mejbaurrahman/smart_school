import type { Metadata } from "next";
import { BackLink } from "@/components/mobile/Shell";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";

export const metadata: Metadata = { title: "বাস ট্র্যাক" };

const STOPS = [
  { name: "মিরপুর ১০ (উঠেছে)", time: "৭:২০", done: true },
  { name: "কাজীপাড়া", time: "৭:৩২", done: true },
  { name: "স্কুল ক্যাম্পাস", time: "৭:৫০", done: false },
];

export default function BusPage() {
  return (
    <main className="relative flex flex-1 flex-col bg-[#E9ECF5]">
      <svg
        role="img"
        aria-label="বাসের রুটের ম্যাপ"
        viewBox="0 0 390 520"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 h-[520px] w-full"
      >
        <rect width="390" height="520" fill="#E9ECF5" />
        <rect x="30" y="60" width="120" height="90" rx="10" fill="#DDE2EF" />
        <rect x="200" y="40" width="150" height="110" rx="10" fill="#DDE2EF" />
        <rect x="20" y="210" width="140" height="120" rx="10" fill="#D7EAD9" />
        <rect x="230" y="230" width="130" height="100" rx="10" fill="#DDE2EF" />
        <rect x="40" y="390" width="120" height="110" rx="10" fill="#DDE2EF" />
        <rect x="220" y="380" width="140" height="120" rx="10" fill="#DDE2EF" />
        <path d="M0 180H390M180 0V520M0 360H390" stroke="#fff" strokeWidth="18" />
        <path d="M60 470 L180 470 L180 180 L330 180 L330 90" fill="none" stroke="#4F46E5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M60 470 L180 470 L180 300" fill="none" stroke="#A5B4FC" strokeWidth="6" strokeLinecap="round" />
        <circle cx="60" cy="470" r="8" fill="#fff" stroke="#4F46E5" strokeWidth="4" />
        <circle cx="180" cy="360" r="8" fill="#fff" stroke="#4F46E5" strokeWidth="4" />
        <circle cx="330" cy="90" r="12" fill="#F59E0B" stroke="#fff" strokeWidth="4" />
        <rect x="160" y="280" width="40" height="40" rx="12" fill="#101935" />
        <path d="M170 306h20v-12a4 4 0 0 0-4-4h-12a4 4 0 0 0-4 4zM170 300h20" stroke="#fff" strokeWidth="2" fill="none" />
      </svg>

      <div className="relative z-10 flex items-center gap-3 px-4 pt-11">
        <div className="rounded-[14px] shadow-[0_6px_16px_rgba(16,25,53,.12)]">
          <BackLink href="/app" />
        </div>
        <h1 className="flex items-center gap-2 rounded-[14px] bg-white px-3.5 py-2.5 font-sans text-base font-semibold shadow-[0_6px_16px_rgba(16,25,53,.12)]">
          <span className="size-2 rounded-full bg-muted" aria-hidden="true" />
          বাস ট্র্যাক
        </h1>
      </div>
      <p role="note" className="relative z-10 mx-4 mt-3 rounded-2xl bg-warn-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-warn-ink">
        নমুনা দেখানো হচ্ছে — বাসের GPS ডিভাইস এখনো যুক্ত হয়নি। যুক্ত হলে এখানে লাইভ অবস্থান দেখা যাবে।
      </p>

      <section
        aria-label="বাসের অবস্থা"
        className="relative z-10 mt-auto flex min-h-[324px] flex-col gap-3.5 rounded-t-[28px] bg-white px-5 pt-3.5 pb-6 shadow-[0_-8px_24px_rgba(16,25,53,.10)]"
      >
        <div className="h-[5px] w-10 self-center rounded-[5px] bg-line-strong" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm text-muted">স্কুলে পৌঁছাবে</div>
            <div className="font-display text-[28px] font-extrabold">৮ মিনিটে</div>
          </div>
          <div className="rounded-xl bg-[#E0E7FF] px-3 py-2 text-sm font-semibold text-[#3730A3]">রাফি বাসে আছে</div>
        </div>
        <ol>
          {STOPS.map((s) => (
            <li key={s.name} className="flex items-center gap-3 py-1.5">
              <span className="size-3 rounded-full" style={{ background: s.done ? "#4F46E5" : "#F59E0B" }} aria-hidden="true" />
              <span className={s.done ? "flex-1 text-[15px] text-muted" : "flex-1 text-[15px] font-semibold"}>{s.name}</span>
              <span className={s.done ? "text-sm text-muted" : "text-sm font-semibold"}>{s.time}</span>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3 border-t border-divider pt-3.5">
          <PictureSlot label="ছবি" className="size-11 rounded-full text-[10px] font-normal" />
          <div className="flex-1">
            <div className="font-semibold">চালক: [নাম]</div>
            <div className="text-[13px] text-muted">ঢাকা মেট্রো-[নম্বর]</div>
          </div>
          <a
            href="tel:"
            aria-label="চালককে কল করুন"
            className="flex size-12 items-center justify-center rounded-[14px] bg-[#16A34A] text-white hover:bg-success hover:text-white"
          >
            <Icon name="phone" size={22} />
          </a>
        </div>
      </section>
    </main>
  );
}
