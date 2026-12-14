import type { Metadata } from "next";
import { MiniStat, ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { Icon } from "@/components/ui/Icon";
import { bnTime } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { BN_MONTHS, todayISO } from "@/lib/dates";
import { staffMonth, teacherContext } from "@/lib/data/teacher";

export const metadata: Metadata = { title: "আমার হাজিরা" };

const LOOK = {
  present: { label: "সময়মতো", c: "#166534" },
  late: { label: "দেরিতে", c: "#B45309" },
  absent: { label: "অনুপস্থিত", c: "#991B1B" },
  leave: { label: "ছুটি", c: "#3730A3" },
} as const;
const WD = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export default async function MyAttendancePage() {
  const { me } = await teacherContext("/teacher/my-attendance");
  const today = todayISO();
  const rows = me ? await staffMonth(me.id, today.slice(0, 7)) : [];
  const todayRow = rows.find((r) => r.day === today);
  const worked = rows.reduce((a, r) => a + (r.inTime && r.outTime ? Math.max(0, mins(r.outTime) - mins(r.inTime)) : 0), 0);
  const n = (k: string) => rows.filter((r) => r.status === k).length;
  const [, mo] = today.split("-").map(Number);

  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/teacher" title="আমার হাজিরা" size={20} sub={BN_MONTHS[mo - 1]} />

      <section className="flex items-center gap-4 rounded-[22px] bg-teacher p-[18px] text-white">
        <span className="flex size-[60px] shrink-0 items-center justify-center rounded-[18px] bg-white/15">
          <Icon name="thumbprint" size={34} strokeWidth={1.6} />
        </span>
        <div className="flex-1">
          <div className="text-[13px] text-teacher-soft">আজ{todayRow?.device ? ` · ${todayRow.device}` : ""}</div>
          <div className="font-display text-2xl font-extrabold">{todayRow?.inTime ? `প্রবেশ ${bnTime(todayRow.inTime)}` : "প্রবেশ রেকর্ড হয়নি"}</div>
          <div className="text-[13px] text-teacher-soft">{todayRow?.outTime ? `প্রস্থান ${bnTime(todayRow.outTime)}` : "প্রস্থান এখনো রেকর্ড হয়নি"}</div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        <MiniStat value={toBn(n("present") + n("late"))} label="উপস্থিত দিন" color="#166534" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
        <MiniStat value={toBn(n("late"))} label="দেরিতে" color="#B45309" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
        <MiniStat value={`${toBn(Math.round(worked / 60))} ঘ.`} label="এ মাসে কর্মঘণ্টা" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
      </div>

      <div className="rounded-[20px] bg-white px-4 py-1.5">
        {rows.length === 0 ? (
          <p className="py-3 text-sm text-muted">এ মাসে এখনো কোনো হাজিরা রেকর্ড হয়নি।</p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">এ মাসের প্রবেশ ও প্রস্থান</caption>
            <thead>
              <tr className="border-b border-divider text-left text-xs font-semibold text-muted">
                <th className="py-2.5 font-semibold">তারিখ</th>
                <th className="w-16 py-2.5 font-semibold">প্রবেশ</th>
                <th className="w-16 py-2.5 font-semibold">প্রস্থান</th>
                <th className="w-16 py-2.5 text-right font-semibold">অবস্থা</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-divider last:border-0">
                  <td className="py-2.5 font-semibold">
                    {toBn(Number(r.day.slice(8)))} {BN_MONTHS[mo - 1].slice(0, 4)}, {WD[new Date(`${r.day}T12:00:00Z`).getUTCDay()]}
                  </td>
                  <td className="py-2.5">{bnTime(r.inTime)}</td>
                  <td className="py-2.5">{bnTime(r.outTime)}</td>
                  <td className="py-2.5 text-right text-xs font-bold" style={{ color: LOOK[r.status].c }}>
                    {LOOK[r.status].label}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ScreenBody>
  );
}
