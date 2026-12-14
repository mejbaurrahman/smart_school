import type { Metadata } from "next";
import { SeatPlan } from "@/components/admin/exams/SeatPlan";
import { StepTracker, type Step } from "@/components/admin/StepTracker";
import { AdminPageHeader, Badge, Panel, PanelTitle, ProgressBar, Table, Th } from "@/components/admin/ui";
import { Button, ButtonLink } from "@/components/ui/Button";
import { toBn } from "@/lib/bn";

export const metadata: Metadata = { title: "পরীক্ষা ব্যবস্থাপনা" };

const STEPS: Step[] = [
  { label: "পরীক্ষা তৈরি", state: "done" },
  { label: "সময়সূচি", state: "done" },
  { label: "সিট প্ল্যান", state: "done" },
  { label: "পরিদর্শক দায়িত্ব", state: "done" },
  { label: "এডমিট কার্ড", state: "current", href: "/admin/admit-cards" },
  { label: "নম্বর জমা", state: "todo" },
  { label: "ফলাফল প্রকাশ", state: "todo" },
];

const SCHEDULE = [
  { date: "১৫ ডিসে, মঙ্গল", cls: "১ম–১০ম", subject: "বাংলা", time: "সকাল ১০:০০–১:০০", rooms: "১২টি কক্ষ", lab: false },
  { date: "১৭ ডিসে, বৃহঃ", cls: "১ম–১০ম", subject: "ইংরেজি", time: "সকাল ১০:০০–১:০০", rooms: "১২টি কক্ষ", lab: false },
  { date: "২০ ডিসে, রবি", cls: "১ম–১০ম", subject: "গণিত", time: "সকাল ১০:০০–১:০০", rooms: "১২টি কক্ষ", lab: false },
  { date: "২২ ডিসে, মঙ্গল", cls: "৩য়–১০ম", subject: "বিজ্ঞান", time: "সকাল ১০:০০–১:০০", rooms: "১০টি কক্ষ", lab: false },
  { date: "২৪ ডিসে, বৃহঃ", cls: "৬ষ্ঠ–১০ম", subject: "ডিজিটাল প্রযুক্তি", time: "সকাল ১০:০০–১২:০০", rooms: "ICT ল্যাব + ৬টি কক্ষ", lab: true },
];

const INVIGILATORS = [
  ["কক্ষ ২০৪", "নাসরিন আক্তার, আরিফ হোসেন"],
  ["কক্ষ ৩০১", "শাহানা বেগম, মাওলানা আব্দুল্লাহ"],
  ["কক্ষ ৪০২", "তানজিলা রহমান, জাহিদ হাসান"],
  ["ICT ল্যাব", "মো. করিম, রবিউল ইসলাম"],
];

const MARKS_PROGRESS: [string, number][] = [
  ["বাংলা", 100],
  ["ইংরেজি", 92],
  ["গণিত", 75],
  ["বিজ্ঞান", 40],
  ["ইতিহাস ও সামাজিক", 0],
  ["ডিজিটাল প্রযুক্তি", 0],
];

export default function ExamsPage() {
  return (
    <>
      <AdminPageHeader
        title="পরীক্ষা ব্যবস্থাপনা"
        subtitle="বার্ষিক পরীক্ষা ২০২৬ · ১৫–২৪ ডিসেম্বর · নমুনা ডেটা"
        actions={
          <>
            <label className="flex items-center gap-2 text-sm font-semibold">
              পরীক্ষা
              <select className="h-[46px] rounded-xl border border-line-strong bg-white px-3 font-sans text-[15px]">
                <option>বার্ষিক পরীক্ষা ২০২৬</option>
                <option>দ্বিতীয় সাময়িক ২০২৬</option>
              </select>
            </label>
            <Button size="sm">+ নতুন পরীক্ষা</Button>
          </>
        }
      />
      <StepTracker steps={STEPS} label="পরীক্ষার ধাপ" />

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_600px] flex-col">
          <PanelTitle
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="outline">সম্পাদনা</Button>
                <Button size="sm">ওয়েবসাইট ও অ্যাপে প্রকাশ</Button>
              </div>
            }
          >
            পরীক্ষার সময়সূচি
          </PanelTitle>
          <Table minWidth={680}>
            <thead>
              <tr>
                <Th className="w-[20%]">তারিখ</Th>
                <Th className="w-[14%]">শ্রেণি</Th>
                <Th className="w-[22%]">বিষয়</Th>
                <Th className="w-[22%]">সময়</Th>
                <Th className="w-[22%]">কক্ষ</Th>
              </tr>
            </thead>
            <tbody>
              {SCHEDULE.map((r) => (
                <tr key={r.date}>
                  <th scope="row" className="font-semibold">{r.date}</th>
                  <td>{r.cls}</td>
                  <td>{r.subject}</td>
                  <td>{r.time}</td>
                  <td>
                    <Badge tone={r.lab ? "brand" : "neutral"}>{r.rooms}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3">
          <h2 className="text-xl">প্রস্তুতি এক নজরে</h2>
          <dl className="m-0 flex flex-col gap-3 text-[15px]">
            {[
              ["মোট পরীক্ষার্থী", "১,২৪৮", ""],
              ["এডমিট কার্ড প্রস্তুত", "১,০৬৪", "text-success"],
              ["ফি বকেয়ার কারণে আটকে আছে", "১৮৪", "text-[#B91C1C]"],
              ["প্রশ্নপত্র জমা", "৫২ / ৫৮", ""],
            ].map(([k, v, c]) => (
              <div key={k} className="flex justify-between">
                <dt>{k}</dt>
                <dd className={`m-0 font-bold ${c}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href="/admin/admit-cards" size="sm" className="mt-1.5">
            এডমিট কার্ড তৈরি করুন →
          </ButtonLink>
        </Panel>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <SeatPlan />
        <Panel className="flex flex-[1_1_320px] flex-col gap-1">
          <h2 className="mb-1.5 text-xl">পরিদর্শক দায়িত্ব — ১৫ ডিসে</h2>
          {INVIGILATORS.map(([room, names]) => (
            <div key={room} className="flex justify-between gap-3 border-b border-divider py-2.5 text-[15px]">
              <b>{room}</b>
              <span className="text-right text-body">{names}</span>
            </div>
          ))}
          <div className="mt-2 text-[13px] text-muted">দায়িত্ব তালিকা শিক্ষক অ্যাপে নোটিফিকেশন হিসেবে গেছে।</div>
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3">
          <h2 className="text-xl">নম্বর জমার অগ্রগতি (৭ম শ্রেণি)</h2>
          {MARKS_PROGRESS.map(([n, pct]) => (
            <div key={n} className="flex items-center gap-3">
              <span className="w-[150px] shrink-0 text-[15px]">{n}</span>
              <div className="flex-1">
                <ProgressBar value={pct} label={n} thickness={10} color={pct === 100 ? "#16A34A" : "#4F46E5"} />
              </div>
              <span className="w-12 text-right text-sm font-semibold">{toBn(pct)}%</span>
            </div>
          ))}
          <div className="text-[13px] text-muted">শিক্ষকরা অ্যাপ থেকে নম্বর দেন → প্রধান শিক্ষক অনুমোদন দিলে ফলাফল প্রকাশ হয়।</div>
        </Panel>
      </div>
    </>
  );
}
