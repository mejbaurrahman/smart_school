import type { Metadata } from "next";
import Link from "next/link";
import { BillForm } from "@/components/admin/fees/BillForm";
import { CounterPayment } from "@/components/admin/fees/CounterPayment";
import { OnlineReview } from "@/components/admin/fees/OnlineReview";
import { AdminPageHeader, Panel, PanelTitle, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { ButtonLink } from "@/components/ui/Button";
import { requireRole } from "@/lib/auth/session";
import { formatTaka, toBn } from "@/lib/bn";
import { bnDate, BN_MONTHS, todayISO } from "@/lib/dates";
import { feeOverview, pendingPaymentRequests } from "@/lib/data/fees";
import { formatPhone } from "@/lib/phone";
import { METHOD_COLORS } from "@/lib/fees-shared";

export const metadata: Metadata = { title: "ফি ও হিসাব" };

const classRange = (a: number, b: number) => (a === b ? CLASS_LABELS[a - 1] : `${CLASS_LABELS[a - 1]}–${CLASS_LABELS[b - 1]}`);

export default async function FeesPage() {
  await requireRole(["school_admin", "staff"], "/admin/fees");
  const [{ collected, due, methods, rates, dues }, online] = await Promise.all([feeOverview(), pendingPaymentRequests()]);
  const [y, m] = todayISO().split("-");
  const methodTotal = methods.reduce((a, x) => a + x.sum, 0);
  const pct = (n: number) => (methodTotal ? Math.round((n / methodTotal) * 100) : 0);

  return (
    <>
      <AdminPageHeader
        title="ফি ও হিসাব ব্যবস্থাপনা"
        subtitle={`${BN_MONTHS[Number(m) - 1]} ${toBn(y)}`}
        actions={
          <ButtonLink size="sm" href="#counter">
            কাউন্টারে ফি গ্রহণ
          </ButtonLink>
        }
      />
      <StatGrid>
        <StatCard label="এ মাসে আদায়" value={formatTaka(collected.sum)} note={`${toBn(collected.n)}টি রসিদ`} />
        <StatCard label="মোট বকেয়া" value={formatTaka(due.sum)} note={`${toBn(due.students)} জন শিক্ষার্থী`} valueClassName={due.sum ? "text-[#B91C1C]" : undefined} />
      </StatGrid>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_560px] flex-col gap-3.5">
          <PanelTitle>বিল তৈরি করুন</PanelTitle>
          <p className="text-sm text-muted">নির্বাচিত শ্রেণির সব নিয়মিত শিক্ষার্থীর নামে একটি করে বিল তৈরি হবে। একই নামের বিল দ্বিতীয়বার তৈরি হবে না।</p>
          <BillForm />
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3.5">
          <h2 className="text-xl">এ মাসের পেমেন্ট মাধ্যম</h2>
          {methods.length === 0 ? (
            <p className="text-sm text-muted">এ মাসে এখনো কোনো ফি আদায় হয়নি।</p>
          ) : (
            <>
              <div role="img" aria-label={methods.map((x) => `${x.method} ${toBn(pct(x.sum))}%`).join(", ")} className="flex h-4 overflow-hidden rounded-full">
                {methods.map((x) => (
                  <div key={x.method} style={{ width: `${pct(x.sum)}%`, background: METHOD_COLORS[x.method] ?? "#5B6280" }} />
                ))}
              </div>
              {methods.map((x) => (
                <div key={x.method} className="flex items-center gap-2 text-sm">
                  <span className="size-2.5 rounded-[3px]" style={{ background: METHOD_COLORS[x.method] ?? "#5B6280" }} />
                  <span className="flex-1">{x.method}</span>
                  <span className="text-muted">{formatTaka(x.sum)}</span>
                  <b>{toBn(pct(x.sum))}%</b>
                </div>
              ))}
            </>
          )}
        </Panel>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_560px] flex-col gap-3.5">
          <PanelTitle>বকেয়া তালিকা</PanelTitle>
          <Table minWidth={600}>
            <thead>
              <tr>
                <Th className="w-[32%]">শিক্ষার্থী</Th>
                <Th className="w-[16%]">শ্রেণি</Th>
                <Th className="w-[18%] text-right">বকেয়া</Th>
                <Th className="w-[14%]">বিল</Th>
                <Th className="w-[20%]">প্রথম শেষ তারিখ</Th>
              </tr>
            </thead>
            <tbody>
              {dues.map((d) => (
                <tr key={d.code}>
                  <th scope="row" className="font-semibold">
                    <Link href={`/admin/students/${encodeURIComponent(d.code)}`}>{d.name}</Link>
                  </th>
                  <td>
                    {CLASS_LABELS[d.classLevel - 1]} ({d.section})
                  </td>
                  <td className="text-right! font-semibold">{formatTaka(d.due)}</td>
                  <td>{toBn(d.bills)}টি</td>
                  <td>{d.oldest ? bnDate(d.oldest) : "—"}</td>
                </tr>
              ))}
              {dues.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-muted">
                    কোনো বকেয়া নেই।
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Panel>
        <CounterPayment />
      </div>

      <Panel id="online" className="flex scroll-mt-24 flex-col gap-3.5">
        <PanelTitle>অনলাইন পেমেন্ট যাচাই ({toBn(online.length)})</PanelTitle>
        <p className="text-sm text-muted">অভিভাবক বিকাশ/নগদ/রকেটে টাকা পাঠিয়ে ট্রানজেকশন আইডি জমা দিয়েছেন। মার্চেন্ট স্টেটমেন্টের সাথে মিলিয়ে গ্রহণ করুন — গ্রহণ করলে রসিদ তৈরি হবে।</p>
        <Table minWidth={760}>
          <thead>
            <tr>
              <Th className="w-[24%]">শিক্ষার্থী</Th>
              <Th className="w-[12%] text-right">পরিমাণ</Th>
              <Th className="w-[22%]">মাধ্যম ও TrxID</Th>
              <Th className="w-[16%]">প্রেরকের নম্বর</Th>
              <Th className="w-[26%]">সিদ্ধান্ত</Th>
            </tr>
          </thead>
          <tbody>
            {online.map((p) => (
              <tr key={p.id}>
                <th scope="row" className="font-semibold">
                  <Link href={`/admin/students/${encodeURIComponent(p.code)}`}>{p.name}</Link>
                  <div className="text-xs font-normal text-muted">
                    {CLASS_LABELS[p.classLevel - 1]} ({p.section}) · {bnDate(p.createdAt.toISOString().slice(0, 10))}
                  </div>
                </th>
                <td className="text-right! font-semibold">{formatTaka(p.amount)}</td>
                <td>
                  {p.method} · <span className="font-mono">{p.trxId}</span>
                </td>
                <td>{p.payerPhone ? formatPhone(p.payerPhone) : "—"}</td>
                <td>
                  <OnlineReview id={p.id} />
                </td>
              </tr>
            ))}
            {online.length === 0 && (
              <tr>
                <td colSpan={5} className="text-muted">
                  যাচাইয়ের অপেক্ষায় কোনো পেমেন্ট নেই।
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Panel>

      <Panel className="flex flex-col gap-3.5">
        <PanelTitle>ফি কাঠামো</PanelTitle>
        {rates.length === 0 ? (
          <p className="text-sm text-muted">ফি কাঠামো এখনো যোগ করা হয়নি। সুপার অ্যাডমিন এটি যোগ করতে পারবেন।</p>
        ) : (
          <Table minWidth={480}>
            <thead>
              <tr>
                <Th className="w-1/3">শ্রেণি</Th>
                <Th className="w-1/3">ফি</Th>
                <Th className="w-1/3 text-right">পরিমাণ</Th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.id}>
                  <td>{classRange(r.classFrom, r.classTo)}</td>
                  <td>{r.title}</td>
                  <td className="text-right!">{formatTaka(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
