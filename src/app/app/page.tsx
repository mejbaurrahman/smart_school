import Link from "next/link";
import { MCard, MCardTitle } from "@/components/mobile/Shell";
import { ParentTabs } from "@/components/parent/ParentTabs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";

const TILES: { label: string; href: string; bg: string; fg: string; icon: IconName }[] = [
  { label: "হাজিরা", href: "/app/attendance", bg: "#DCFCE7", fg: "#15803D", icon: "check" },
  { label: "ফলাফল", href: "/app/result", bg: "#E0E7FF", fg: "#4338CA", icon: "bars" },
  { label: "ফি", href: "/app/fee", bg: "#FCE7F3", fg: "#BE185D", icon: "wallet" },
  { label: "পরীক্ষা", href: "/app/admit", bg: "#E0F2FE", fg: "#0369A1", icon: "admit" },
  { label: "বাস ট্র্যাক", href: "/app/bus", bg: "#FFEDD5", fg: "#C2410C", icon: "van" },
  { label: "AI সহায়ক", href: "/app/ai", bg: "#EDE9FE", fg: "#6D28D9", icon: "sparkle" },
];

const CLASSES = [
  { s: "গণিত", teacher: "মো. করিম স্যার", t: "০৮:০০", color: "#4F46E5" },
  { s: "বিজ্ঞান", teacher: "শাহানা ম্যাডাম", t: "০৮:৪৫", color: "#16A34A" },
  { s: "ইংরেজি", teacher: "রবিউল স্যার", t: "০৯:৩০", color: "#F59E0B" },
];

export default function ParentHome() {
  return (
    <>
      <main className="flex flex-1 flex-col gap-4 pb-4">
        <header className="flex items-center justify-between rounded-b-[28px] bg-brand px-5 pt-11 pb-16 text-white">
          <div>
            <div className="text-sm text-on-brand">আসসালামু আলাইকুম</div>
            <h1 className="text-[22px] font-bold">আহমেদ সাহেব</h1>
          </div>
          <button
            type="button"
            aria-label="নোটিফিকেশন (নতুন আছে)"
            className="relative flex size-11 items-center justify-center rounded-[14px] bg-white/15 text-white"
          >
            <Icon name="bell" size={22} />
            <span className="absolute top-[9px] right-2.5 size-2 rounded-full bg-accent" />
          </button>
        </header>

        <section
          aria-label="শিক্ষার্থী"
          className="mx-4 -mt-14 flex items-center gap-3.5 rounded-[20px] bg-white p-4 shadow-[0_10px_28px_rgba(16,25,53,.10)]"
        >
          <PictureSlot label="ছবি" className="size-14 rounded-2xl text-[11px] font-normal" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-lg font-bold">রাফি আহমেদ</div>
            <div className="text-[13px] text-muted">৭ম শ্রেণি · শাখা ক · রোল ১২</div>
          </div>
          <div className="rounded-xl bg-success-soft px-2.5 py-1.5 text-center text-[#166534]">
            <div className="text-[11px]">আজ</div>
            <div className="text-sm font-bold">উপস্থিত</div>
          </div>
        </section>

        <nav aria-label="সেবাসমূহ" className="mx-4 grid grid-cols-3 gap-2.5">
          {TILES.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white px-1.5 py-3.5 text-[13px] font-semibold text-ink hover:text-ink hover:shadow-sm"
            >
              <span className="flex size-10 items-center justify-center rounded-xl" style={{ background: t.bg, color: t.fg }}>
                <Icon name={t.icon} size={20} />
              </span>
              {t.label}
            </Link>
          ))}
        </nav>

        <MCard className="mx-4">
          <MCardTitle aside="শনিবার">আজকের ক্লাস</MCardTitle>
          <ul className="flex flex-col gap-3">
            {CLASSES.map((c) => (
              <li key={c.s} className="flex items-center gap-3">
                <span className="h-9 w-1 rounded" style={{ background: c.color }} />
                <div className="flex-1">
                  <div className="text-[15px] font-semibold">{c.s}</div>
                  <div className="text-xs text-muted">{c.teacher}</div>
                </div>
                <span className="text-[13px] text-muted">{c.t}</span>
              </li>
            ))}
          </ul>
        </MCard>

        <div className="mx-4 flex items-center gap-3 rounded-[20px] bg-warn-soft px-4 py-3.5 text-[#B45309]">
          <Icon name="alert" size={22} />
          <p className="flex-1 text-sm text-warn-ink">
            <b>হোমওয়ার্ক:</b> গণিত অনুশীলনী ৫.২ — কাল জমা দিতে হবে
          </p>
        </div>
      </main>
      <ParentTabs active="/app" />
    </>
  );
}
