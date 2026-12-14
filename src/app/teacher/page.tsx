import Link from "next/link";
import { MCard, MCardTitle } from "@/components/mobile/Shell";
import { TeacherTabs } from "@/components/teacher/TeacherTabs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";

const ACTIONS: { label: string; href?: string; bg: string; fg: string; icon: IconName }[] = [
  { label: "হাজিরা নিন", href: "/teacher/attendance", bg: "#DCFCE7", fg: "#15803D", icon: "check" },
  { label: "নম্বর এন্ট্রি", href: "/teacher/marks", bg: "#E0E7FF", fg: "#4338CA", icon: "pencil" },
  { label: "হোমওয়ার্ক দিন", href: "/teacher/homework", bg: "#FEF3C7", fg: "#B45309", icon: "book" },
  { label: "অভিভাবক মেসেজ", bg: "#FCE7F3", fg: "#BE185D", icon: "chat" },
];

const PERIODS = [
  { t: "০৮:০০", c: "৭ম (ক) — গণিত", room: "কক্ষ ২০৪", s: "শেষ", sc: "#5B6280", now: false },
  { t: "০৯:৩০", c: "৮ম (খ) — গণিত", room: "কক্ষ ৩০১", s: "চলছে", sc: "#0F766E", now: true },
  { t: "১১:০০", c: "৯ম (বিজ্ঞান) — উচ্চতর গণিত", room: "কক্ষ ৪০২", s: "পরবর্তী", sc: "#B45309", now: false },
];

const tile = "flex flex-col gap-2.5 rounded-[18px] bg-white p-4 font-semibold text-ink";

export default function TeacherHome() {
  return (
    <>
      <main className="flex flex-1 flex-col gap-4 pb-4">
        <header className="flex flex-col gap-[18px] rounded-b-[28px] bg-teacher px-5 pt-11 pb-6 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-teacher-soft">শিক্ষক প্যানেল</div>
              <h1 className="text-[22px] font-bold">মো. করিম স্যার</h1>
              <div className="text-[13px] text-teacher-soft">গণিত · শ্রেণি শিক্ষক ৭ম (ক)</div>
            </div>
            <PictureSlot label="ছবি" className="size-[52px] rounded-2xl bg-white/20 text-[11px] font-normal text-white" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-[14px] bg-white/15 p-2.5 text-center">
              <div className="font-display text-xl font-extrabold">৫</div>
              <div className="text-xs text-teacher-soft">আজকের ক্লাস</div>
            </div>
            <div className="rounded-[14px] bg-white/15 p-2.5 text-center">
              <div className="font-display text-xl font-extrabold">৩২</div>
              <div className="text-xs text-teacher-soft">জমা বাকি</div>
            </div>
            <Link href="/teacher/my-attendance" className="rounded-[14px] bg-white/15 p-2.5 text-center text-white hover:bg-white/25 hover:text-white">
              <div className="font-display text-xl font-extrabold">৭:৩৮</div>
              <div className="text-xs text-teacher-soft">আমার প্রবেশ →</div>
            </Link>
          </div>
        </header>

        <nav aria-label="দ্রুত কাজ" className="mx-4 grid grid-cols-2 gap-2.5">
          {ACTIONS.map((a) => {
            const inner = (
              <>
                <span className="flex size-[42px] items-center justify-center rounded-xl" style={{ background: a.bg, color: a.fg }}>
                  <Icon name={a.icon} size={22} />
                </span>
                {a.label}
              </>
            );
            return a.href ? (
              <Link key={a.label} href={a.href} className={`${tile} hover:text-ink hover:shadow-sm`}>
                {inner}
              </Link>
            ) : (
              <span key={a.label} aria-disabled="true" title="শিগগিরই আসছে" className={tile}>
                {inner}
              </span>
            );
          })}
        </nav>

        <MCard className="mx-4">
          <MCardTitle aside="শনিবার">আজকের রুটিন</MCardTitle>
          <ol className="flex flex-col gap-3">
            {PERIODS.map((p) => (
              <li
                key={p.t}
                aria-current={p.now ? "time" : undefined}
                className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${p.now ? "bg-teacher-soft" : "bg-white"}`}
              >
                <span className="w-11 text-[13px] text-muted">{p.t}</span>
                <div className="flex-1">
                  <div className="text-[15px] font-semibold">{p.c}</div>
                  <div className="text-xs text-muted">{p.room}</div>
                </div>
                <span className="text-xs font-semibold" style={{ color: p.sc }}>
                  {p.s}
                </span>
              </li>
            ))}
          </ol>
        </MCard>
      </main>
      <TeacherTabs active="/teacher" />
    </>
  );
}
