import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { MCard, MCardTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { TeacherTabs } from "@/components/teacher/TeacherTabs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { db, schema } from "@/db";
import { bnTime, PERIODS, routineDay, ROUTINE_DAYS } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { nowTime, todayISO, todayWeekday } from "@/lib/dates";
import { teacherDay } from "@/lib/data/routine";
import { teacherContext, teachingLoad } from "@/lib/data/teacher";

const tile = "flex flex-col gap-2.5 rounded-[18px] bg-white p-4 font-semibold text-ink hover:text-ink hover:shadow-sm";

/** A period runs 40 minutes from its start time. */
const periodState = (start: string, now: string) => {
  const [h, m] = start.split(":").map(Number);
  const [nh, nm] = now.split(":").map(Number);
  const a = h * 60 + m;
  const n = nh * 60 + nm;
  return n >= a + 40 ? "done" : n >= a ? "now" : "next";
};
const STATE = { done: { label: "শেষ", c: "#5B6280" }, now: { label: "চলছে", c: "#0F766E" }, next: { label: "পরবর্তী", c: "#B45309" } };

export default async function TeacherHome() {
  const { user, me } = await teacherContext("/teacher");
  const rDay = routineDay(todayWeekday());
  const [periods, { load }, [att]] = await Promise.all([
    me && rDay != null ? teacherDay(me.id, rDay) : Promise.resolve([]),
    teachingLoad(me?.id ?? null),
    me
      ? db.select().from(schema.attendance).where(and(eq(schema.attendance.staffId, me.id), eq(schema.attendance.day, todayISO())))
      : Promise.resolve([] as (typeof schema.attendance.$inferSelect)[]),
  ]);
  const now = nowTime();
  const handlesComplaints = (user.permissions ?? []).includes("complaints");

  const actions: { label: string; href: string; bg: string; fg: string; icon: IconName }[] = [
    { label: "হাজিরা নিন", href: "/teacher/attendance", bg: "#DCFCE7", fg: "#15803D", icon: "check" },
    { label: "নম্বর এন্ট্রি", href: "/teacher/marks", bg: "#E0E7FF", fg: "#4338CA", icon: "pencil" },
    { label: "হোমওয়ার্ক দিন", href: "/teacher/homework", bg: "#FEF3C7", fg: "#B45309", icon: "book" },
    handlesComplaints
      ? { label: "অভিযোগ বক্স", href: "/admin/complaints", bg: "#FCE7F3", fg: "#BE185D", icon: "chat" }
      : { label: "পাসওয়ার্ড বদলান", href: "/account", bg: "#FCE7F3", fg: "#BE185D", icon: "lock" },
  ];

  return (
    <>
      <main className="flex flex-1 flex-col gap-4 pb-4">
        <header className="flex flex-col gap-[18px] rounded-b-[28px] bg-teacher px-5 pt-11 pb-6 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-teacher-soft">শিক্ষক প্যানেল</div>
              <h1 className="truncate text-[22px] font-bold">{me?.name ?? user.name}</h1>
              <div className="text-[13px] text-teacher-soft">{[me?.designation, me?.subject].filter(Boolean).join(" · ") || "শিক্ষক"}</div>
            </div>
            <Link href="/account" aria-label="অ্যাকাউন্ট ও পাসওয়ার্ড">
              <PictureSlot label="ছবি" className="size-[52px] rounded-2xl bg-white/20 text-[11px] font-normal text-white" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-[14px] bg-white/15 p-2.5 text-center">
              <div className="font-display text-xl font-extrabold">{toBn(periods.length)}</div>
              <div className="text-xs text-teacher-soft">আজকের ক্লাস</div>
            </div>
            <div className="rounded-[14px] bg-white/15 p-2.5 text-center">
              <div className="font-display text-xl font-extrabold">{toBn(load.length)}</div>
              <div className="text-xs text-teacher-soft">আমার শ্রেণি</div>
            </div>
            <Link href="/teacher/my-attendance" className="rounded-[14px] bg-white/15 p-2.5 text-center text-white hover:bg-white/25 hover:text-white">
              <div className="font-display text-xl font-extrabold">{att?.inTime ? bnTime(att.inTime) : "—"}</div>
              <div className="text-xs text-teacher-soft">আমার প্রবেশ →</div>
            </Link>
          </div>
        </header>

        {!me && (
          <p className="mx-4 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink">
            আপনার লগইন এখনো কোনো শিক্ষকের তথ্যের সাথে যুক্ত হয়নি। স্কুল অফিস “শিক্ষক ও স্টাফ” পাতা থেকে লগইন তৈরি করলে রুটিন ও হাজিরা দেখা যাবে।
          </p>
        )}

        <nav aria-label="দ্রুত কাজ" className="mx-4 grid grid-cols-2 gap-2.5">
          {actions.map((a) => (
            <Link key={a.label} href={a.href} className={tile}>
              <span className="flex size-[42px] items-center justify-center rounded-xl" style={{ background: a.bg, color: a.fg }}>
                <Icon name={a.icon} size={22} />
              </span>
              {a.label}
            </Link>
          ))}
        </nav>

        <MCard className="mx-4">
          <MCardTitle aside={rDay == null ? "শুক্রবার" : ROUTINE_DAYS[rDay]}>আজকের রুটিন</MCardTitle>
          {periods.length === 0 ? (
            <p className="text-sm text-muted">{rDay == null ? "আজ সাপ্তাহিক ছুটি।" : "আজ আপনার কোনো ক্লাস নেই।"}</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {periods.map((p) => {
                const start = PERIODS[p.period]?.[1] ?? "00:00";
                const s = periodState(start, now);
                return (
                  <li
                    key={p.period}
                    aria-current={s === "now" ? "time" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${s === "now" ? "bg-teacher-soft" : "bg-white"}`}
                  >
                    <span className="w-11 text-[13px] text-muted">{bnTime(start)}</span>
                    <div className="flex-1">
                      <div className="text-[15px] font-semibold">
                        {CLASS_LABELS[p.classLevel - 1]} ({p.section}) — {p.subject}
                      </div>
                      <div className="text-xs text-muted">{p.room ? `কক্ষ ${p.room}` : `${PERIODS[p.period]?.[0]} পিরিয়ড`}</div>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: STATE[s].c }}>
                      {STATE[s].label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </MCard>
      </main>
      <TeacherTabs active="/teacher" />
    </>
  );
}
