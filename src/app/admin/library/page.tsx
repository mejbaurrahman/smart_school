import type { Metadata } from "next";
import { IssuedBooks } from "@/components/admin/library/IssuedBooks";
import { AddBookButton, IssueForm } from "@/components/admin/library/LibraryForms";
import { AdminPageHeader, Callout, Panel, ProgressBar, StatCard, StatGrid } from "@/components/admin/ui";
import { requireStaffPage } from "@/lib/actions/guard";
import { formatTaka, toBn } from "@/lib/bn";
import { FINE_PER_DAY, libraryOverview } from "@/lib/data/library";

export const metadata: Metadata = { title: "লাইব্রেরি" };

export default async function LibraryPage() {
  await requireStaffPage("/admin/library");
  const d = await libraryOverview();
  const max = Math.max(1, ...d.cats.map((c) => c.copies));
  const due = new Date(Date.parse(d.today) + 14 * 864e5).toISOString().slice(0, 10);
  return (
    <>
      <AdminPageHeader
        title="লাইব্রেরি ব্যবস্থাপনা"
        subtitle="বই ইস্যু, ফেরত, জরিমানা আর স্টক এক জায়গায়"
        actions={<AddBookButton categories={d.cats.map((c) => c.category)} />}
      />
      <StatGrid>
        <StatCard label="মোট বই" value={toBn(d.books.copies.toLocaleString("en-IN"))} note={`${toBn(d.books.titles)}টি শিরোনাম`} />
        <StatCard label="এখন ইস্যু করা" value={toBn(d.loans.length)} />
        <StatCard label="ফেরত দিতে দেরি" value={toBn(d.overdue)} valueClassName={d.overdue ? "text-[#B91C1C]" : undefined} />
        <StatCard label="জরিমানা আদায় (এ মাসে)" value={formatTaka(d.fines)} />
      </StatGrid>
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">দ্রুত বই ইস্যু</h2>
            <IssueForm defaultDue={due} />
          </Panel>
          <IssuedBooks loans={d.loans} today={d.today} />
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">ধরন অনুযায়ী বই</h2>
            {d.cats.length === 0 && <p className="text-sm text-muted">এখনো কোনো বই যোগ করা হয়নি।</p>}
            {d.cats.map((c) => (
              <div key={c.category} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[15px]">
                  <span>{c.category}</span>
                  <b>{toBn(c.copies)}</b>
                </div>
                <ProgressBar value={(c.copies / max) * 100} label={c.category} />
              </div>
            ))}
          </Panel>
          <Callout tone="purple" className="rounded-[18px] px-5">
            <b>জরিমানা:</b> ফেরতের তারিখের পর প্রতিদিন {formatTaka(FINE_PER_DAY)} — ফেরত নেওয়ার সময় নিজে থেকে হিসাব হয়।
          </Callout>
        </div>
      </div>
    </>
  );
}
