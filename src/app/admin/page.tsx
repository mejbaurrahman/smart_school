import { AdminPageHeader, Badge, Panel, PanelTitle, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import Link from "next/link";

const KPIS = [
  { label: "মোট শিক্ষার্থী", value: "১,২৪৮", note: "↑ গত বছরের চেয়ে ৮% বেশি", dot: "#4F46E5", noteClassName: "text-success" },
  { label: "আজকের উপস্থিতি", value: "৯২.৪%", note: "১,১৫৩ জন উপস্থিত", dot: "#16A34A" },
  { label: "ডিসেম্বরের ফি আদায়", value: "৳ ১৪.৬ লাখ", note: "লক্ষ্যের ৭৮%", dot: "#F59E0B" },
  { label: "বকেয়া ফি", value: "৳ ৩.২ লাখ", note: "১৮৪ জন শিক্ষার্থী", dot: "#DC2626", noteClassName: "text-[#B91C1C]" },
];

const ATTENDANCE = [96, 94, 95, 91, 93, 90, 92, 88, 89, 94];

const ACTIONS: { label: string; icon: IconName; href: string }[] = [
  { label: "হাজিরা নিন", icon: "check", href: "/admin/attendance" },
  { label: "নোটিশ পাঠান", icon: "send", href: "/admin/notices" },
  { label: "ফলাফল তৈরি", icon: "bars", href: "/admin/exams" },
  { label: "ফি রসিদ", icon: "wallet", href: "/admin/fees" },
  { label: "রুটিন বানান", icon: "calendar", href: "/admin/routine" },
  { label: "আইডি কার্ড", icon: "idcard", href: "/admin/id-cards" },
];

const PAYMENTS = [
  { name: "রাফি আহমেদ", cls: "৭ম", method: "বিকাশ", amount: "৳ ১,৫০০", status: "paid" },
  { name: "নুসরাত জাহান", cls: "১০ম", method: "নগদ", amount: "৳ ২,২০০", status: "paid" },
  { name: "তানভীর হাসান", cls: "৪র্থ", method: "কার্ড", amount: "৳ ১,২০০", status: "pending" },
  { name: "মারিয়া ইসলাম", cls: "৯ম", method: "—", amount: "৳ ২,০০০", status: "due" },
] as const;

const STATUS = {
  paid: { tone: "success", label: "পরিশোধিত" },
  pending: { tone: "warn", label: "প্রক্রিয়াধীন" },
  due: { tone: "danger", label: "বকেয়া" },
} as const;

const AGENDA = [
  { t: "০৯:০০", title: "শিক্ষক সভা", sub: "কনফারেন্স রুম" },
  { t: "১১:৩০", title: "৯ম শ্রেণির অভিভাবক মিটিং", sub: "অডিটোরিয়াম" },
  { t: "০২:০০", title: "বিজয় দিবস প্রস্তুতি", sub: "খেলার মাঠ" },
  { t: "০৪:০০", title: "বার্ষিক ফলাফল অনুমোদন", sub: "প্রধান শিক্ষকের কক্ষ" },
];

function AttendanceChart() {
  return (
    <Panel className="flex-[2_1_480px]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">শ্রেণিভিত্তিক আজকের উপস্থিতি</h2>
        <span className="text-sm text-muted">শতাংশ (%)</span>
      </div>
      <div
        role="img"
        aria-label="১ম থেকে ১০ম শ্রেণির উপস্থিতির বার চার্ট"
        className="flex h-[220px] items-end gap-3.5 border-b border-line"
      >
        {ATTENDANCE.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[13px] font-semibold">{toBn(v)}</span>
            <div
              className="w-full max-w-10 rounded-t-lg"
              style={{ height: ((v - 70) / 30) * 180, background: v < 90 ? "#F59E0B" : "#4F46E5" }}
            />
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
    </Panel>
  );
}

export default function AdminDashboardPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] sm:text-[30px]">শুভ সন্ধ্যা, প্রধান শিক্ষক</h1>
          <div className="text-[15px] text-muted">শনিবার, ১২ ডিসেম্বর ২০২৬ · নমুনা ডেটা</div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <form action="/admin/students" className="flex h-[46px] min-w-[260px] items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-muted">
            <Icon name="search" size={18} />
            <input
              name="q"
              aria-label="খুঁজুন"
              placeholder="শিক্ষার্থী, রোল বা আইডি খুঁজুন"
              className="flex-1 border-0 bg-transparent font-sans text-[15px] text-ink outline-none"
            />
          </form>
          <Button size="sm">+ নতুন শিক্ষার্থী</Button>
        </div>
      </div>

      <StatGrid min={220}>
        {KPIS.map((k) => (
          <StatCard key={k.label} kpi {...k} />
        ))}
      </StatGrid>

      <div className="flex flex-wrap gap-4">
        <AttendanceChart />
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
          <PanelTitle action={<Link href="/admin/fees" className="text-[15px] font-semibold">সব দেখুন</Link>}>
            সাম্প্রতিক ফি পেমেন্ট
          </PanelTitle>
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
              {PAYMENTS.map((p) => (
                <tr key={p.name}>
                  <th scope="row" className="font-semibold">{p.name}</th>
                  <td>{p.cls}</td>
                  <td>{p.method}</td>
                  <td className="text-right!">{p.amount}</td>
                  <td>
                    <Badge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <Panel className="flex flex-[1_1_300px] flex-col gap-3.5">
          <h2 className="text-xl">আজকের সময়সূচি</h2>
          {AGENDA.map((g) => (
            <div key={g.t} className="flex items-start gap-3">
              <span className="w-16 shrink-0 text-[15px] font-semibold text-brand">{g.t}</span>
              <div>
                <div className="text-[15px] font-semibold">{g.title}</div>
                <div className="text-[13px] text-muted">{g.sub}</div>
              </div>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
