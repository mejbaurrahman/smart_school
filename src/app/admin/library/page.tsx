import type { Metadata } from "next";
import { IssuedBooks } from "@/components/admin/library/IssuedBooks";
import { AdminPageHeader, Callout, Panel, ProgressBar, StatCard, StatGrid } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

export const metadata: Metadata = { title: "লাইব্রেরি" };

const CATEGORIES: [string, string, number][] = [
  ["গল্প ও উপন্যাস", "৩,২১০", 82],
  ["বিজ্ঞান", "১,৮৪০", 55],
  ["পাঠ্যবই ও সহায়ক", "১,৬২০", 48],
  ["ইতিহাস ও মুক্তিযুদ্ধ", "৯৮০", 30],
  ["ইংরেজি বই", "৭৬০", 24],
];

export default function LibraryPage() {
  return (
    <>
      <AdminPageHeader
        title="লাইব্রেরি ব্যবস্থাপনা"
        subtitle="বই ইস্যু, ফেরত, জরিমানা আর স্টক এক জায়গায় · নমুনা ডেটা"
        actions={
          <>
            <Button size="sm" variant="outline">বারকোড লেবেল প্রিন্ট</Button>
            <Button size="sm">+ নতুন বই যোগ</Button>
          </>
        }
      />
      <StatGrid>
        <StatCard label="মোট বই" value="৮,৪১০" />
        <StatCard label="এখন ইস্যু করা" value="৩৮৬" />
        <StatCard label="ফেরত দিতে দেরি" value="২৭" valueClassName="text-[#B91C1C]" />
        <StatCard label="জরিমানা আদায় (এ মাসে)" value="৳ ৬৪০" />
      </StatGrid>
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">দ্রুত বই ইস্যু</h2>
            <form className="flex flex-wrap items-end gap-3">
              <TextField compact label="শিক্ষার্থী আইডি / আইডি কার্ড স্ক্যান" placeholder="SS-২০২২-০৪১৮" className="flex-[1_1_200px]" />
              <TextField compact label="বইয়ের বারকোড" placeholder="BK-০০৪৫১২" className="flex-[1_1_200px]" />
              <TextField compact label="ফেরতের তারিখ" defaultValue="২৬ ডিসেম্বর" className="flex-[0_1_150px]" />
              <Button size="sm" type="submit" className="px-5">ইস্যু করুন</Button>
            </form>
          </Panel>
          <IssuedBooks />
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">ধরন অনুযায়ী বই</h2>
            {CATEGORIES.map(([n, count, pct]) => (
              <div key={n} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[15px]">
                  <span>{n}</span>
                  <b>{count}</b>
                </div>
                <ProgressBar value={pct} label={n} />
              </div>
            ))}
          </Panel>
          <Callout tone="purple" className="rounded-[18px] px-5">
            <b>স্বয়ংক্রিয় রিমাইন্ডার:</b> ফেরতের ১ দিন আগে শিক্ষার্থী ও অভিভাবকের অ্যাপে নোটিফিকেশন যায়। দেরি হলে প্রতিদিন ৳ ২ জরিমানা যোগ হয়।
          </Callout>
        </div>
      </div>
    </>
  );
}
