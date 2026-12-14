import type { Metadata } from "next";
import { RollCallForm } from "@/components/admin/attendance/RollCallForm";
import { AdminPageHeader, Badge, Callout, Panel, PanelTitle, StatCard, StatGrid, Table, Th, type Tone } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { requireRole } from "@/lib/auth/session";
import { bnTime } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { bnLongDate, todayISO } from "@/lib/dates";
import { attendanceDay, rollCall, sectionsOf } from "@/lib/data/attendance";

export const metadata: Metadata = { title: "হাজিরা" };

const STATUS: Record<string, { tone: Tone; label: string }> = {
  present: { tone: "success", label: "উপস্থিত" },
  late: { tone: "warn", label: "দেরিতে" },
  absent: { tone: "danger", label: "অনুপস্থিত" },
  leave: { tone: "brand", label: "ছুটি" },
};

const of = (total: number) => <span className="text-base font-semibold text-muted">/ {toBn(total)}</span>;
const selectCls = "min-h-[46px] rounded-xl border border-line-strong bg-white px-3 text-[15px]";

type Props = { searchParams: Promise<{ class?: string; section?: string; date?: string }> };

export default async function AttendancePage({ searchParams }: Props) {
  await requireRole(["school_admin", "staff"], "/admin/attendance");
  const sp = await searchParams;
  const today = todayISO();
  const day = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) && sp.date <= today ? sp.date : today;
  const cls = Math.min(10, Math.max(1, Number(sp.class) || 1));
  const sections = await sectionsOf(cls);
  const section = sp.section && sections.includes(sp.section) ? sp.section : (sections[0] ?? "ক");
  const [stats, roll] = await Promise.all([attendanceDay(day), rollCall(cls, section, day)]);

  return (
    <>
      <AdminPageHeader
        title="হাজিরা"
        subtitle={bnLongDate(day)}
        actions={
          <ButtonLink size="sm" variant="outline" href="/kiosk">
            গেট ডিভাইস স্ক্রিন
          </ButtonLink>
        }
      />
      <StatGrid>
        <StatCard label="শিক্ষার্থী উপস্থিত" value={<>{toBn(stats.studentsPresent)} {of(stats.students)}</>} note={`হাজিরা নেওয়া হয়েছে ${toBn(stats.studentsMarked)} জনের`} />
        <StatCard label="শিক্ষক ও স্টাফ উপস্থিত" value={<>{toBn(stats.staffPresent)} {of(stats.staff)}</>} />
        <StatCard label="দেরিতে এসেছে" value={toBn(stats.late)} valueClassName={stats.late ? "text-[#B45309]" : undefined} />
      </StatGrid>

      <Panel className="flex flex-col gap-4">
        <PanelTitle>শ্রেণির হাজিরা খাতা</PanelTitle>
        <form className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
            শ্রেণি
            <select name="class" defaultValue={cls} className={selectCls}>
              {CLASS_LABELS.map((l, i) => (
                <option key={l} value={i + 1}>
                  {l} শ্রেণি
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
            শাখা
            <select name="section" defaultValue={section} className={selectCls}>
              {(sections.length ? sections : [section]).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
            তারিখ
            <input type="date" name="date" defaultValue={day} max={today} className={selectCls} />
          </label>
          <button type="submit" className="min-h-[46px] rounded-xl bg-ink px-4 font-semibold text-white">
            দেখান
          </button>
        </form>
        {roll.length === 0 ? (
          <p className="text-muted">এই শ্রেণি ও শাখায় কোনো শিক্ষার্থী নেই।</p>
        ) : (
          <RollCallForm key={`${cls}-${section}-${day}`} classLevel={cls} section={section} day={day} students={roll} />
        )}
      </Panel>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_520px] flex-col gap-3">
          <h2 className="text-xl">আজকের প্রবেশ (ফিঙ্গারপ্রিন্ট)</h2>
          {stats.entries.length === 0 ? (
            <p className="text-sm text-muted">গেটের ফিঙ্গারপ্রিন্ট ডিভাইস থেকে আসা প্রবেশ এখানে দেখা যাবে। ডিভাইস এখনো যুক্ত হয়নি বা আজ কেউ স্ক্যান করেনি।</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {stats.entries.map((e, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-canvas px-3 py-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E0E7FF] text-brand-strong">
                    <Icon name="thumbprint" size={22} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">{e.student ?? e.staff}</div>
                    <div className="text-[13px] text-muted">
                      {e.student ? `শিক্ষার্থী · ${CLASS_LABELS[(e.classLevel ?? 1) - 1]} (${e.section})` : `শিক্ষক${e.subject ? ` · ${e.subject}` : ""}`}
                      {e.device && ` · ${e.device}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[15px] font-bold">{bnTime(e.time)}</div>
                    <Badge tone={STATUS[e.status].tone}>{STATUS[e.status].label}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="flex flex-[1_1_380px] flex-col gap-3.5">
          <h2 className="text-xl">শিক্ষক ও স্টাফ</h2>
          {stats.staffToday.length === 0 ? (
            <p className="text-sm text-muted">শিক্ষক ও স্টাফের তালিকা এখনো যোগ করা হয়নি।</p>
          ) : (
            <Table minWidth={380}>
              <thead>
                <tr>
                  <Th className="w-[40%]">নাম</Th>
                  <Th className="w-[20%]">প্রবেশ</Th>
                  <Th className="w-[40%]">অবস্থা</Th>
                </tr>
              </thead>
              <tbody>
                {stats.staffToday.map((t) => (
                  <tr key={t.id}>
                    <th scope="row" className="font-semibold">
                      {t.name}
                      {t.subject && <div className="text-[13px] font-normal text-muted">{t.subject}</div>}
                    </th>
                    <td>{bnTime(t.inTime)}</td>
                    <td>{t.status ? <Badge tone={STATUS[t.status].tone}>{STATUS[t.status].label}</Badge> : <span className="text-muted">রেকর্ড নেই</span>}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
      </div>

      <Callout tone="brand" className="rounded-[18px] px-[22px] py-[18px] leading-[1.8]">
        হাজিরা খাতা থেকে বা গেটের ফিঙ্গারপ্রিন্ট ডিভাইস থেকে — দুইভাবেই হাজিরা জমা হয়। একই দিনে দুইবার নিলে শেষেরটি থাকবে; ডিভাইসের প্রবেশের সময় মুছে যায় না।
      </Callout>
    </>
  );
}
