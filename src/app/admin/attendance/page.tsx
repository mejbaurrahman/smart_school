import type { Metadata } from "next";
import Link from "next/link";
import { FingerprintEnroll } from "@/components/admin/attendance/FingerprintEnroll";
import { LiveScanFeed } from "@/components/admin/attendance/LiveScanFeed";
import { AdminPageHeader, Badge, Callout, Panel, PanelTitle, StatCard, StatGrid, Table, Th, type Tone } from "@/components/admin/ui";
import { Button, ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "ফিঙ্গারপ্রিন্ট হাজিরা" };

const DEVICES = [
  { name: "মেইন গেট — ডিভাইস ১", for: "শিক্ষার্থী", online: true },
  { name: "মেইন গেট — ডিভাইস ২", for: "শিক্ষার্থী", online: true },
  { name: "শিক্ষক কক্ষ", for: "শিক্ষক ও স্টাফ", online: true },
  { name: "পেছনের গেট", for: "শিক্ষার্থী", online: false },
];

const TEACHERS: { name: string; subject: string; in: string; out: string; tone: Tone; status: string }[] = [
  { name: "মো. করিম", subject: "গণিত", in: "৭:৩৮", out: "—", tone: "success", status: "সময়মতো" },
  { name: "শাহানা বেগম", subject: "বিজ্ঞান", in: "৭:৪৫", out: "—", tone: "success", status: "সময়মতো" },
  { name: "রবিউল ইসলাম", subject: "ইংরেজি", in: "৮:১২", out: "—", tone: "warn", status: "১২ মিনিট দেরি" },
  { name: "নাসরিন আক্তার", subject: "বাংলা", in: "৭:৫০", out: "—", tone: "success", status: "সময়মতো" },
  { name: "জাহিদ হাসান", subject: "ইতিহাস", in: "—", out: "—", tone: "brand", status: "ছুটিতে (অনুমোদিত)" },
  { name: "তানজিলা রহমান", subject: "ডিজিটাল প্রযুক্তি", in: "—", out: "—", tone: "danger", status: "আসেননি" },
];

const of = (total: string) => <span className="text-base font-semibold text-muted">/ {total}</span>;

export default function AttendancePage() {
  return (
    <>
      <AdminPageHeader
        title="ফিঙ্গারপ্রিন্ট হাজিরা"
        subtitle="রবিবার, ১৩ ডিসেম্বর ২০২৬ · লাইভ · নমুনা ডেটা"
        actions={
          <>
            <Button size="sm" variant="outline">মাসিক রিপোর্ট</Button>
            <ButtonLink size="sm" href="/kiosk">ডিভাইস স্ক্রিন দেখুন</ButtonLink>
          </>
        }
      />
      <StatGrid>
        <StatCard label="শিক্ষার্থী উপস্থিত" value={<>১,১৫৩ {of("১,২৪৮")}</>} />
        <StatCard label="শিক্ষক ও স্টাফ উপস্থিত" value={<>৫৪ {of("৫৮")}</>} />
        <StatCard label="দেরিতে এসেছে" value="৪১" valueClassName="text-[#B45309]" />
        <StatCard label="আঙুলের ছাপ নিবন্ধিত" value="৯৮%" note="২৬ জন বাকি" />
      </StatGrid>

      <div className="flex flex-wrap items-start gap-5">
        <LiveScanFeed />
        <Panel className="flex flex-[1_1_320px] flex-col">
          <h2 className="mb-1.5 text-xl">ডিভাইসের অবস্থা</h2>
          {DEVICES.map((d) => (
            <div key={d.name} className="flex items-center gap-3 border-b border-divider py-2.5">
              <span className={`size-2.5 rounded-full ${d.online ? "bg-[#16A34A]" : "bg-accent"}`} />
              <div className="flex-1">
                <div className="text-[15px] font-semibold">{d.name}</div>
                <div className="text-[13px] text-muted">{d.for}</div>
              </div>
              <span className={`text-[13px] font-semibold ${d.online ? "text-[#166534]" : "text-[#92400E]"}`}>
                {d.online ? "অনলাইন" : "অফলাইন — ডেটা জমা আছে"}
              </span>
            </div>
          ))}
          <div className="mt-2.5 text-[13px] leading-relaxed text-muted">
            ইন্টারনেট না থাকলেও ডিভাইস হাজিরা জমা রাখে, সংযোগ ফিরলে নিজে থেকেই সিঙ্ক হয়।
          </div>
        </Panel>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_560px] flex-col gap-3.5">
          <PanelTitle action={<Link href="#" className="text-[15px] font-semibold">সব দেখুন</Link>}>শিক্ষকদের আজকের হাজিরা</PanelTitle>
          <Table minWidth={620}>
            <thead>
              <tr>
                <Th className="w-[26%]">শিক্ষক</Th>
                <Th className="w-[20%]">বিষয়</Th>
                <Th className="w-[14%]">প্রবেশ</Th>
                <Th className="w-[14%]">প্রস্থান</Th>
                <Th className="w-[26%]">অবস্থা</Th>
              </tr>
            </thead>
            <tbody>
              {TEACHERS.map((t) => (
                <tr key={t.name}>
                  <th scope="row" className="font-semibold">{t.name}</th>
                  <td>{t.subject}</td>
                  <td>{t.in}</td>
                  <td>{t.out}</td>
                  <td>
                    <Badge tone={t.tone}>{t.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <FingerprintEnroll />
      </div>

      <Callout tone="brand" className="rounded-[18px] px-[22px] py-[18px] leading-[1.8]">
        <b>নিয়ম:</b> শিক্ষার্থী সকাল ৮:০০-র পরে এলে &quot;দেরিতে&quot; · প্রবেশ ও প্রস্থানের সময় অভিভাবকের অ্যাপে নোটিফিকেশন,
        প্রয়োজনে SMS · ৯:৩০-এর মধ্যে না এলে অভিভাবককে &quot;অনুপস্থিত&quot; বার্তা · শিক্ষকের প্রবেশ-প্রস্থান থেকে মাসিক কর্মঘণ্টা
        ও বেতন রিপোর্ট · সাপ্তাহিক ছুটি ও সরকারি ছুটিতে হাজিরা গণনা বন্ধ।
      </Callout>
    </>
  );
}
