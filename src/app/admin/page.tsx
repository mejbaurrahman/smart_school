import Link from "next/link";
import { EventForm } from "@/components/admin/dashboard/EventForm";
import { AdminPageHeader, Badge, Panel, PanelTitle, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { bnTime } from "@/lib/academic";
import { deleteEvent } from "@/lib/actions/events";
import { requireStaffPage } from "@/lib/actions/guard";
import { formatTaka, formatTakaShort, toBn } from "@/lib/bn";
import { bnLongDate, nowTime } from "@/lib/dates";
import { dashboard } from "@/lib/data/dashboard";

const ACTIONS: { label: string; icon: IconName; href: string }[] = [
  { label: "হাজিরা নিন", icon: "check", href: "/admin/attendance" },
  { label: "নোটিশ পাঠান", icon: "send", href: "/admin/notices" },
  { label: "ফলাফল তৈরি", icon: "bars", href: "/admin/exams" },
  { label: "ফি রসিদ", icon: "wallet", href: "/admin/fees" },
  { label: "রুটিন বানান", icon: "calendar", href: "/admin/routine" },
  { label: "আইডি কার্ড", icon: "idcard", href: "/admin/id-cards" },
];

function greeting(time: string) {
  const h = Number(time.slice(0, 2));
  if (h >= 5 && h < 12) return "সুপ্রভাত";
  if (h >= 12 && h < 16) return "শুভ দুপুর";
  if (h >= 16 && h < 18) return "শুভ বিকেল";
  return "শুভ সন্ধ্যা";
}

function AttendanceChart({ values }: { values: (number | null)[] }) {
  return (
    <Panel className="flex-[2_1_480px]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">শ্রেণিভিত্তিক আজকের উপস্থিতি</h2>
        <span className="text-sm text-muted">শতাংশ (%)</span>
      </div>
      <div role="img" aria-label="১ম থেকে ১০ম শ্রেণির আজকের উপস্থিতির বার চার্ট" className="flex h-[220px] items-end gap-3.5 border-b border-line">
        {values.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[13px] font-semibold">{v === null ? "—" : toBn(v)}</span>
            {v !== null && (
              <div className="w-full max-w-10 rounded-t-lg" style={{ height: Math.max(4, v * 1.8), background: v < 90 ? "#F59E0B" : "#4F46E5" }} />
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3.5 pt-2" aria-hidden="true">
        {CLASS_LABELS.map((l) => (
          <div key={l} className="flex-1 text-center text-[13px] text-muted">
            {l}
          </div>
        ))}
      </div>
      {values.every((v) => v === null) && <p className="mt-3 text-sm text-muted">আজ এখনো কোনো হাজিরা নেওয়া হয়নি।</p>}
    </Panel>
  );
}

export default async function AdminDashboardPage() {
  const me = await requireStaffPage("/admin");
  const d = await dashboard();
  const pct = d.attendance.pct;

  return (
    <>
      <AdminPageHeader
        title={`${greeting(nowTime())}, ${me.name}`}
        subtitle={bnLongDate(d.today)}
        actions={
          <>
            <form action="/admin/students" className="flex h-[46px] min-w-[240px] items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-muted">
              <Icon name="search" size={18} />
              <input name="q" aria-label="খুঁজুন" placeholder="শিক্ষার্থী, রোল বা আইডি খুঁজুন" className="flex-1 border-0 bg-transparent font-sans text-[15px] text-ink outline-none" />
            </form>
            <ButtonLink size="sm" href="/admin/students/new">
              + নতুন শিক্ষার্থী
            </ButtonLink>
          </>
        }
      />

      <StatGrid min={220}>
        <StatCard kpi label="মোট শিক্ষার্থী" value={toBn(d.students.toLocaleString("en-IN"))} note={`এ বছর নতুন ${toBn(d.newThisYear)} জন`} dot="#4F46E5" />
        <StatCard
          kpi
          label="আজকের উপস্থিতি"
          value={pct === null ? "—" : `${toBn(pct.toFixed(1))}%`}
          note={d.attendance.marked ? `${toBn(d.attendance.present)} জন উপস্থিত` : "এখনো হাজিরা নেওয়া হয়নি"}
          dot="#16A34A"
        />
        <StatCard kpi label="এ মাসের ফি আদায়" value={formatTakaShort(d.collected)} dot="#F59E0B" />
        <StatCard
          kpi
          label="বকেয়া ফি"
          value={formatTakaShort(d.due.sum)}
          note={`${toBn(d.due.students)} জন শিক্ষার্থী`}
          dot="#DC2626"
          noteClassName={d.due.students ? "text-[#B91C1C]" : undefined}
        />
      </StatGrid>

      {(d.newAdmissions > 0 || d.newComplaints > 0 || d.pending.length > 0) && (
        <div className="flex flex-wrap gap-2.5">
          {d.pending.length > 0 && (
            <Link href="/admin/fees#online" className="rounded-full bg-warn-soft px-3.5 py-2 text-sm font-semibold text-warn-ink">
              যাচাইয়ের অপেক্ষায় অনলাইন পেমেন্ট: {toBn(d.pending.length)}টি →
            </Link>
          )}
          {d.newAdmissions > 0 && (
            <Link href="/admin/admissions" className="rounded-full bg-brand-soft px-3.5 py-2 text-sm font-semibold">
              নতুন ভর্তি আবেদন: {toBn(d.newAdmissions)}টি →
            </Link>
          )}
          {d.newComplaints > 0 && (
            <Link href="/admin/complaints" className="rounded-full bg-danger-soft px-3.5 py-2 text-sm font-semibold text-[#991B1B]">
              নতুন অভিযোগ: {toBn(d.newComplaints)}টি →
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <AttendanceChart values={d.byClass} />
        <Panel className="flex flex-[1_1_300px] flex-col gap-3">
          <h2 className="text-xl">দ্রুত কাজ</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {ACTIONS.map((a) => (
              <Link
                key={a.label}
                href={a.href}
                className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-line bg-canvas p-2.5 text-sm font-semibold text-ink hover:border-line-strong hover:text-ink"
              >
                <Icon name={a.icon} size={20} className="text-brand" />
                {a.label}
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="flex flex-wrap gap-4">
        <Panel className="flex-[2_1_480px]">
          <PanelTitle action={<Link href="/admin/fees" className="text-[15px] font-semibold">সব দেখুন</Link>}>সাম্প্রতিক ফি পেমেন্ট</PanelTitle>
          {d.payments.length + d.pending.length === 0 ? (
            <p className="text-muted">এখনো কোনো পেমেন্ট নেই।</p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th className="w-[30%]">শিক্ষার্থী</Th>
                  <Th className="w-[14%]">শ্রেণি</Th>
                  <Th className="w-[18%]">মাধ্যম</Th>
                  <Th className="w-[18%] text-right">পরিমাণ</Th>
                  <Th className="w-[20%]">অবস্থা</Th>
                </tr>
              </thead>
              <tbody>
                {d.pending.map((p, i) => (
                  <tr key={`p${i}`}>
                    <th scope="row" className="font-semibold">{p.name}</th>
                    <td>{CLASS_LABELS[p.classLevel - 1]}</td>
                    <td>{p.method}</td>
                    <td className="text-right!">{formatTaka(p.amount)}</td>
                    <td>
                      <Badge tone="warn">যাচাই বাকি</Badge>
                    </td>
                  </tr>
                ))}
                {d.payments.map((p, i) => (
                  <tr key={i}>
                    <th scope="row" className="font-semibold">{p.name}</th>
                    <td>{CLASS_LABELS[p.classLevel - 1]}</td>
                    <td>{p.method}</td>
                    <td className="text-right!">{formatTaka(p.amount)}</td>
                    <td>
                      <Badge tone="success">পরিশোধিত</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
        <Panel className="flex flex-[1_1_300px] flex-col gap-3.5">
          <h2 className="text-xl">আজকের সময়সূচি</h2>
          {d.events.length === 0 && <p className="text-sm text-muted">আজ কোনো অনুষ্ঠান নেই।</p>}
          {d.events.map((g) => (
            <div key={g.id} className="flex items-start gap-3">
              <span className="w-16 shrink-0 text-[15px] font-semibold text-brand">{bnTime(nowTime(g.startsAt))}</span>
              <div className="flex-1">
                <div className="text-[15px] font-semibold">{g.title}</div>
                {g.place && <div className="text-[13px] text-muted">{g.place}</div>}
              </div>
              <form action={deleteEvent.bind(null, g.id)}>
                <button type="submit" aria-label={`${g.title} মুছুন`} className="text-[13px] text-muted hover:text-[#B91C1C]">
                  মুছুন
                </button>
              </form>
            </div>
          ))}
          <EventForm today={d.today} />
        </Panel>
      </div>
    </>
  );
}
