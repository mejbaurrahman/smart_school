import type { Metadata } from "next";
import Link from "next/link";
import { MCard, MCardTitle, MiniStat, ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { NoChild } from "@/components/parent/NoChild";
import { bnTime } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { BN_MONTHS, todayISO } from "@/lib/dates";
import { guardianContext, monthAttendance } from "@/lib/data/guardian";

export const metadata: Metadata = { title: "হাজিরা" };

const WEEKDAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"];
const LOOK = {
  present: { bg: "#DCFCE7", fg: "#166534", label: "উপস্থিত" },
  absent: { bg: "#FEE2E2", fg: "#991B1B", label: "অনুপস্থিত" },
  late: { bg: "#FEF3C7", fg: "#92400E", label: "দেরিতে" },
  leave: { bg: "#E0E7FF", fg: "#3730A3", label: "ছুটি নিয়েছে" },
  off: { bg: "#E6E8F2", fg: "#5B6280", label: "সাপ্তাহিক ছুটি" },
  none: { bg: "transparent", fg: "#101935", label: "" },
} as const;

const shift = (ym: string, by: number) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { child } = await guardianContext("/app/attendance");
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const { m } = await searchParams;
  const ym = m && /^\d{4}-\d{2}$/.test(m) && m <= thisMonth ? m : thisMonth;
  if (!child) {
    return (
      <ScreenBody>
        <ScreenTitle back="/app" title="হাজিরা" />
        <NoChild />
      </ScreenBody>
    );
  }

  const rows = await monthAttendance(child.id, ym);
  const [y, mo] = ym.split("-").map(Number);
  const daysIn = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const blanks = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 1) % 7;
  const days = Array.from({ length: daysIn }, (_, i) => {
    const iso = `${ym}-${String(i + 1).padStart(2, "0")}`;
    const row = rows.get(iso);
    const friday = new Date(`${iso}T12:00:00Z`).getUTCDay() === 5;
    const kind: keyof typeof LOOK = row ? row.status : friday ? "off" : "none";
    return { d: i + 1, iso, kind };
  });
  const count = (k: string) => days.filter((d) => d.kind === k).length;
  const todayRow = rows.get(today);
  const monthLabel = `${BN_MONTHS[mo - 1]} ${toBn(y)}`;

  return (
    <ScreenBody>
      <ScreenTitle back="/app" title="হাজিরা" sub={child.name} />

      <div className="grid grid-cols-3 gap-2.5">
        <MiniStat value={toBn(count("present"))} label="উপস্থিত" color="#15803D" />
        <MiniStat value={toBn(count("absent"))} label="অনুপস্থিত" color="#B91C1C" />
        <MiniStat value={toBn(count("late"))} label="দেরিতে" color="#B45309" />
      </div>

      <MCard>
        <div className="flex items-center justify-between">
          <Link href={`/app/attendance?m=${shift(ym, -1)}`} aria-label="আগের মাস" className="flex size-11 items-center justify-center rounded-xl border border-line bg-white text-lg text-ink">
            ‹
          </Link>
          <h2 className="text-lg font-bold">{monthLabel}</h2>
          {ym < thisMonth ? (
            <Link href={`/app/attendance?m=${shift(ym, 1)}`} aria-label="পরের মাস" className="flex size-11 items-center justify-center rounded-xl border border-line bg-white text-lg text-ink">
              ›
            </Link>
          ) : (
            <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl border border-line bg-white text-lg opacity-40">
              ›
            </span>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-1" aria-label={`${monthLabel}-এর হাজিরা`}>
          {Array.from({ length: blanks }, (_, b) => (
            <li key={`b${b}`} aria-hidden="true" />
          ))}
          {days.map(({ d, iso, kind }) => {
            const look = LOOK[kind];
            const isToday = iso === today;
            return (
              <li
                key={d}
                aria-label={`${toBn(d)} ${BN_MONTHS[mo - 1]}${look.label ? `: ${look.label}` : ""}${isToday ? " (আজ)" : ""}`}
                aria-current={isToday ? "date" : undefined}
                className={cn("box-border flex h-10 items-center justify-center rounded-[10px] text-sm font-semibold", iso > today && "opacity-50")}
                style={{ background: look.bg, color: look.fg, border: isToday ? "2px solid #4F46E5" : 0 }}
              >
                {toBn(d)}
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap gap-3 text-xs text-muted">
          {(["present", "absent", "late", "leave", "off"] as const).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: LOOK[k].bg }} />
              {LOOK[k].label}
            </span>
          ))}
        </div>
      </MCard>

      <MCard className="gap-2.5">
        <MCardTitle>আজকের এন্ট্রি</MCardTitle>
        <div className="flex justify-between text-[15px]">
          <span>স্কুলে প্রবেশ{todayRow?.device ? ` (${todayRow.device})` : ""}</span>
          <b className={todayRow?.inTime ? undefined : "text-muted"}>{bnTime(todayRow?.inTime)}</b>
        </div>
        <div className="flex justify-between text-[15px]">
          <span>স্কুল থেকে বের হওয়া</span>
          <b className={todayRow?.outTime ? undefined : "text-muted"}>{bnTime(todayRow?.outTime)}</b>
        </div>
      </MCard>
    </ScreenBody>
  );
}
