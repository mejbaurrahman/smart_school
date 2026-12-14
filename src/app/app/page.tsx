import Link from "next/link";
import { MCard, MCardTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { NoChild } from "@/components/parent/NoChild";
import { ParentTabs } from "@/components/parent/ParentTabs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { bnTime, PERIODS, routineDay, ROUTINE_DAYS } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { bnDate, todayWeekday } from "@/lib/dates";
import { guardianContext, guardianNotices, openHomework, todayAttendance } from "@/lib/data/guardian";
import { dayRoutine } from "@/lib/data/routine";

const TILES: { label: string; href: string; bg: string; fg: string; icon: IconName }[] = [
  { label: "হাজিরা", href: "/app/attendance", bg: "#DCFCE7", fg: "#15803D", icon: "check" },
  { label: "ফলাফল", href: "/app/result", bg: "#E0E7FF", fg: "#4338CA", icon: "bars" },
  { label: "ফি", href: "/app/fee", bg: "#FCE7F3", fg: "#BE185D", icon: "wallet" },
  { label: "পরীক্ষা", href: "/app/admit", bg: "#E0F2FE", fg: "#0369A1", icon: "admit" },
  { label: "বাস ট্র্যাক", href: "/app/bus", bg: "#FFEDD5", fg: "#C2410C", icon: "van" },
  { label: "AI সহায়ক", href: "/app/ai", bg: "#EDE9FE", fg: "#6D28D9", icon: "sparkle" },
];

const STATUS = {
  present: { label: "উপস্থিত", cls: "bg-success-soft text-[#166534]" },
  late: { label: "দেরিতে", cls: "bg-warn-soft text-[#92400E]" },
  absent: { label: "অনুপস্থিত", cls: "bg-[#FEE2E2] text-[#991B1B]" },
  leave: { label: "ছুটি", cls: "bg-divider text-muted" },
} as const;

export default async function ParentHome() {
  const { user, children, child } = await guardianContext("/app");
  const rDay = routineDay(todayWeekday());
  const [att, classes, homework, notices] = child
    ? await Promise.all([
        todayAttendance(child.id),
        rDay == null ? Promise.resolve([]) : dayRoutine(child.classLevel, child.section, rDay),
        openHomework(child.classLevel, child.section),
        guardianNotices(child.classLevel),
      ])
    : [null, [], [], []];
  const status = att ? STATUS[att.status] : null;

  return (
    <>
      <main className="flex flex-1 flex-col gap-4 pb-4">
        <header className="flex items-center justify-between rounded-b-[28px] bg-brand px-5 pt-11 pb-16 text-white">
          <div className="min-w-0">
            <div className="text-sm text-on-brand">আসসালামু আলাইকুম</div>
            <h1 className="truncate text-[22px] font-bold">{user.name}</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="#notices"
              aria-label={`নোটিশ${notices.length ? ` (${toBn(notices.length)}টি)` : ""}`}
              className="relative flex size-11 items-center justify-center rounded-[14px] bg-white/15 text-white hover:text-white"
            >
              <Icon name="bell" size={22} />
              {notices.length > 0 && <span className="absolute top-[9px] right-2.5 size-2 rounded-full bg-accent" />}
            </Link>
            <Link href="/account" aria-label="অ্যাকাউন্ট ও পাসওয়ার্ড" className="flex size-11 items-center justify-center rounded-[14px] bg-white/15 text-white hover:text-white">
              <Icon name="settings" size={22} />
            </Link>
          </div>
        </header>

        {!child ? (
          <div className="mx-4 -mt-14">
            <NoChild />
          </div>
        ) : (
          <>
            <section
              aria-label="শিক্ষার্থী"
              className="mx-4 -mt-14 flex flex-col gap-3 rounded-[20px] bg-white p-4 shadow-[0_10px_28px_rgba(16,25,53,.10)]"
            >
              <div className="flex items-center gap-3.5">
                <PictureSlot label="ছবি" className="size-14 rounded-2xl text-[11px] font-normal" />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-lg font-bold">{child.name}</div>
                  <div className="text-[13px] text-muted">
                    {CLASS_LABELS[child.classLevel - 1]} শ্রেণি · শাখা {child.section}
                    {child.roll != null && ` · রোল ${toBn(child.roll)}`}
                  </div>
                </div>
                <div className={`rounded-xl px-2.5 py-1.5 text-center ${status?.cls ?? "bg-divider text-muted"}`}>
                  <div className="text-[11px]">আজ</div>
                  <div className="text-sm font-bold">{status?.label ?? (rDay == null ? "ছুটি" : "অপেক্ষমাণ")}</div>
                </div>
              </div>
              {children.length > 1 && (
                <ChildSwitcher
                  current={child.id}
                  kids={children.map((k) => ({ id: k.id, label: `${k.name} (${CLASS_LABELS[k.classLevel - 1]})` }))}
                />
              )}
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
              <MCardTitle aside={rDay == null ? "শুক্রবার" : ROUTINE_DAYS[rDay]}>আজকের ক্লাস</MCardTitle>
              {classes.length === 0 ? (
                <p className="text-sm text-muted">{rDay == null ? "আজ সাপ্তাহিক ছুটি।" : "আজকের রুটিন এখনো যোগ করা হয়নি।"}</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {classes.map((c) => (
                    <li key={c.period} className="flex items-center gap-3">
                      <span className="h-9 w-1 rounded" style={{ background: c.color ?? "#4F46E5" }} />
                      <div className="flex-1">
                        <div className="text-[15px] font-semibold">{c.subject}</div>
                        <div className="text-xs text-muted">{c.teacher ?? "শিক্ষক নির্ধারিত হয়নি"}</div>
                      </div>
                      <span className="text-[13px] text-muted">{bnTime(PERIODS[c.period]?.[1])}</span>
                    </li>
                  ))}
                </ul>
              )}
            </MCard>

            {homework.map((h) => (
              <div key={h.id} className="mx-4 flex items-center gap-3 rounded-[20px] bg-warn-soft px-4 py-3.5 text-[#B45309]">
                <Icon name="alert" size={22} />
                <p className="flex-1 text-sm text-warn-ink">
                  <b>হোমওয়ার্ক ({h.subject}):</b> {h.title}
                  {h.dueAt && ` — জমা ${bnDate(h.dueAt, false)}`}
                </p>
              </div>
            ))}

            <MCard className="mx-4 scroll-mt-4">
              <div id="notices" />
              <MCardTitle>নোটিশ</MCardTitle>
              {notices.length === 0 ? (
                <p className="text-sm text-muted">নতুন কোনো নোটিশ নেই।</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {notices.map((n) => (
                    <li key={n.id} className="border-b border-divider pb-3 last:border-0 last:pb-0">
                      <div className="text-[15px] font-semibold">{n.title}</div>
                      {n.body && <p className="mt-0.5 line-clamp-3 text-[13px] text-muted">{n.body}</p>}
                      <div className="mt-1 text-xs text-muted">{bnDate(n.publishedAt)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </MCard>
          </>
        )}
      </main>
      <ParentTabs active="/app" />
    </>
  );
}
