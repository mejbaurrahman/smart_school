import type { Metadata } from "next";
import { CounterPayment } from "@/components/admin/fees/CounterPayment";
import { AdminPageHeader, Badge, Panel, PanelTitle, StatCard, StatGrid, Table, Th, type Tone } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "ফি ও হিসাব" };

const STRUCTURE = [
  ["১ম–২য়", "৳ ১,০০০", "৳ ৫০০", "৳ ৩,০০০", "৳ ১,৫০০"],
  ["৩য়–৫ম", "৳ ১,২০০", "৳ ৫০০", "৳ ৩,৫০০", "৳ ১,৫০০"],
  ["৬ষ্ঠ–৮ম", "৳ ১,৫০০", "৳ ৬০০", "৳ ৪,০০০", "৳ ২,০০০"],
  ["৯ম–১০ম", "৳ ১,৮০০", "৳ ৮০০", "৳ ৫,০০০", "৳ ২,৫০০"],
];

const METHODS: [string, string, number][] = [
  ["বিকাশ", "#E2136E", 46],
  ["নগদ", "#F7941D", 24],
  ["কাউন্টারে নগদ", "#101935", 14],
  ["রকেট", "#8C3494", 8],
  ["কার্ড / ব্যাংক", "#4F46E5", 8],
];

const DUES: { name: string; cls: string; amount: string; age: string; tone: Tone; action: string }[] = [
  { name: "জান্নাতুল ফেরদৌস", cls: "৭ম (ক)", amount: "৳ ৩,৬০০", age: "২ মাস", tone: "brand", action: "SMS পাঠানো" },
  { name: "মাহির চৌধুরী", cls: "৯ম (খ)", amount: "৳ ৪,৪০০", age: "২ মাস", tone: "brand", action: "SMS পাঠানো" },
  { name: "তানভীর হাসান", cls: "৪র্থ (ক)", amount: "৳ ১,২০০", age: "১ মাস", tone: "warn", action: "প্রক্রিয়াধীন" },
  { name: "মারিয়া ইসলাম", cls: "৯ম (ক)", amount: "৳ ৬,২০০", age: "৩ মাস", tone: "danger", action: "সভা প্রয়োজন" },
];

const BN_PCT = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]) + "%";

export default function FeesPage() {
  return (
    <>
      <AdminPageHeader
        title="ফি ও হিসাব ব্যবস্থাপনা"
        subtitle="ডিসেম্বর ২০২৬ · নমুনা ডেটা"
        actions={
          <>
            <Button size="sm" variant="outline">হিসাব রিপোর্ট (PDF/Excel)</Button>
            <Button size="sm">কাউন্টারে ফি গ্রহণ</Button>
          </>
        }
      />
      <StatGrid>
        <StatCard label="এ মাসে আদায়" value="৳ ১৪.৬ লাখ" note="লক্ষ্যের ৭৮%" />
        <StatCard label="মোট বকেয়া" value="৳ ৩.২ লাখ" note="১৮৪ জন শিক্ষার্থী" valueClassName="text-[#B91C1C]" />
        <StatCard label="বৃত্তি ও ছাড়" value="৳ ৮৬,০০০" note="৭২ জন (মেধা / ভাইবোন / দরিদ্র)" />
        <StatCard label="বিলম্ব ফি আদায়" value="৳ ৯,৪০০" note="১৫ তারিখের পর" />
      </StatGrid>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_560px] flex-col gap-3.5">
          <PanelTitle action={<Button size="sm" variant="outline">সম্পাদনা</Button>}>ফি কাঠামো (শ্রেণিভিত্তিক)</PanelTitle>
          <Table minWidth={600}>
            <thead>
              <tr>
                <Th className="w-1/5">শ্রেণি</Th>
                <Th className="w-1/5 text-right">মাসিক বেতন</Th>
                <Th className="w-1/5 text-right">পরীক্ষা ফি</Th>
                <Th className="w-1/5 text-right">ভর্তি / সেশন ফি</Th>
                <Th className="w-1/5 text-right">বাস (মাসিক)</Th>
              </tr>
            </thead>
            <tbody>
              {STRUCTURE.map(([cls, ...fees]) => (
                <tr key={cls}>
                  <th scope="row" className="font-semibold">{cls}</th>
                  {fees.map((f, i) => (
                    <td key={i} className="text-right!">{f}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
          <div className="text-[13px] text-muted">পরিবর্তন করলে নতুন মাস থেকে অ্যাপ, ওয়েবসাইট ও রসিদে স্বয়ংক্রিয়ভাবে প্রযোজ্য হবে।</div>
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3.5">
          <h2 className="text-xl">পেমেন্ট মাধ্যম</h2>
          <div
            role="img"
            aria-label={METHODS.map(([n, , p]) => `${n} ${BN_PCT(p)}`).join(", ")}
            className="flex h-4 overflow-hidden rounded-full"
          >
            {METHODS.map(([n, c, p]) => (
              <div key={n} style={{ width: `${p}%`, background: c }} />
            ))}
          </div>
          {METHODS.map(([n, c, p]) => (
            <div key={n} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-[3px]" style={{ background: c }} />
              <span className="flex-1">{n}</span>
              <b>{BN_PCT(p)}</b>
            </div>
          ))}
        </Panel>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_560px] flex-col gap-3.5">
          <PanelTitle action={<Button size="sm">সবাইকে রিমাইন্ডার SMS</Button>}>বকেয়া তালিকা</PanelTitle>
          <Table minWidth={600}>
            <thead>
              <tr>
                <Th className="w-[28%]">শিক্ষার্থী</Th>
                <Th className="w-[16%]">শ্রেণি</Th>
                <Th className="w-[18%] text-right">বকেয়া</Th>
                <Th className="w-[16%]">সময়</Th>
                <Th className="w-[22%]">পদক্ষেপ</Th>
              </tr>
            </thead>
            <tbody>
              {DUES.map((d) => (
                <tr key={d.name}>
                  <th scope="row" className="font-semibold">{d.name}</th>
                  <td>{d.cls}</td>
                  <td className="text-right! font-semibold">{d.amount}</td>
                  <td>{d.age}</td>
                  <td>
                    <Badge tone={d.tone}>{d.action}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <CounterPayment />
      </div>
    </>
  );
}
