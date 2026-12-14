import Link from "next/link";
import { Badge, Panel } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import {
  COMPLAINT_ACCESS,
  COMPLAINT_RULES,
  COMPLAINT_STATUS,
  ROLE_LABELS,
  type ComplaintStatus,
  type ComplaintTarget,
} from "@/components/complaint/rules";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { bnDate } from "@/lib/dates";
import { formatPhone } from "@/lib/phone";
import { NoteForm } from "./NoteForm";

type Complaint = {
  id: string;
  trackingNo: string | null;
  target: string;
  aboutName: string | null;
  subject: string;
  body: string;
  submittedBy: string | null;
  contact: string | null;
  status: string;
  createdAt: Date;
};
type LogRow = { id: string; note: string; at: Date; by: string | null };

const MATRIX_ROWS: Record<ComplaintTarget, string> = {
  teacher: "শিক্ষকের বিরুদ্ধে",
  head: "প্রধান শিক্ষকের বিরুদ্ধে",
  student: "শিক্ষার্থীর বিরুদ্ধে",
  other: "অন্যান্য (স্টাফ / সুবিধা)",
};
const MATRIX_COLS = ["president", "head", "cmt", "guardian", "accused"] as const;

const statusOf = (s: string) => COMPLAINT_STATUS[s as ComplaintStatus] ?? { label: s, tone: "neutral" as const };

export function ComplaintInbox({ list, selected, log, viewerLabel }: { list: Complaint[]; selected: Complaint | null; log: LogRow[]; viewerLabel: string }) {
  const sel = selected;
  const target = sel ? (sel.target as ComplaintTarget) : null;
  const viewers = target
    ? COMPLAINT_ACCESS[target].map((k) => (k === "guardian" ? `${(sel!.aboutName ?? "").split(" (")[0]}-এর অভিভাবক` : ROLE_LABELS[k as keyof typeof ROLE_LABELS]))
    : [];

  return (
    <>
      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[1_1_380px] flex-col gap-2.5 p-[18px]">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg">অভিযোগ ({toBn(list.length)})</h2>
            <span className="text-[13px] text-muted">{viewerLabel}</span>
          </div>
          {list.length === 0 && (
            <div className="flex flex-col items-center rounded-[14px] bg-canvas p-6 text-center leading-[1.7] text-muted">
              <Icon name="lock" size={28} />
              আপনার দেখার অনুমতি আছে এমন কোনো অভিযোগ নেই।
            </div>
          )}
          {list.map((c) => {
            const st = statusOf(c.status);
            return (
              <Link
                key={c.id}
                href={`/admin/complaints?id=${c.id}`}
                aria-current={c.id === sel?.id ? "true" : undefined}
                className={cn(
                  "flex flex-col gap-1.5 rounded-[14px] border-2 px-3.5 py-3 text-left font-sans text-ink hover:text-ink",
                  c.id === sel?.id ? "border-brand bg-brand-soft" : "border-transparent bg-canvas",
                )}
              >
                <span className="flex justify-between gap-2 text-xs text-muted">
                  <span>
                    {c.trackingNo ?? "—"} · {bnDate(c.createdAt, false)}
                  </span>
                  <Badge tone={st.tone} className="px-2 py-0.5 text-xs">
                    {st.label}
                  </Badge>
                </span>
                <span className="text-[15px] font-bold">{c.subject}</span>
                <span className="text-[13px] text-body">
                  বিরুদ্ধে: <b>{c.aboutName ?? "—"}</b> ({COMPLAINT_RULES[c.target as ComplaintTarget]?.label ?? c.target})
                </span>
              </Link>
            );
          })}
        </Panel>

        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          {sel && (
            <Panel className="flex flex-col gap-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <div className="text-[13px] text-muted">
                    {sel.trackingNo} · জমা দিয়েছেন: {sel.submittedBy ?? "—"} · {bnDate(sel.createdAt)}
                    {sel.contact && ` · যোগাযোগ: ${toBn(formatPhone(sel.contact))}`}
                  </div>
                  <h2 className="text-2xl">{sel.subject}</h2>
                </div>
                <Badge tone={statusOf(sel.status).tone} className="self-start px-3 py-1.5 text-sm">
                  {statusOf(sel.status).label}
                </Badge>
              </div>
              <p className="m-0 whitespace-pre-line text-base leading-[1.8] text-body">{sel.body}</p>
              <div className="flex flex-col gap-2 rounded-[14px] bg-canvas px-4 py-3.5">
                <b className="text-sm">যারা দেখতে পারছেন</b>
                <div className="flex flex-wrap gap-1.5">
                  {viewers.map((v) => (
                    <span key={v} className="rounded-full border border-line bg-white px-2.5 py-1 text-[13px] font-semibold">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <b className="text-sm">কার্যক্রম</b>
                <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
                  <li className="flex gap-3 text-sm">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand" />
                    <span className="flex-1">অভিযোগ জমা হয়েছে</span>
                    <span className="text-muted">{bnDate(sel.createdAt, false)}</span>
                  </li>
                  {log.map((l) => (
                    <li key={l.id} className="flex gap-3 text-sm">
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand" />
                      <span className="flex-1">
                        {l.note}
                        {l.by && <span className="text-muted"> — {l.by}</span>}
                      </span>
                      <span className="text-muted">{bnDate(l.at, false)}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <NoteForm key={sel.id} id={sel.id} status={sel.status} />
            </Panel>
          )}

          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-lg">কে কোন অভিযোগ দেখতে পারবেন</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-separate border-spacing-0 text-[15px]">
                <thead>
                  <tr className="[&>th]:border-b [&>th]:border-divider [&>th]:bg-canvas [&>th]:px-3.5 [&>th]:py-3 [&>th]:text-left [&>th]:text-sm [&>th]:font-semibold [&>th]:text-muted">
                    <th scope="col" className="w-1/4 rounded-tl-xl">অভিযোগের ধরন</th>
                    <th scope="col">সভাপতি</th>
                    <th scope="col">প্রধান শিক্ষক</th>
                    <th scope="col">অভিযোগ ব্যবস্থাপনা শিক্ষক</th>
                    <th scope="col">সংশ্লিষ্ট অভিভাবক</th>
                    <th scope="col" className="rounded-tr-xl">অভিযুক্ত ব্যক্তি</th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-b [&_td]:border-divider [&_td]:px-3.5 [&_td]:py-3 [&_th]:border-b [&_th]:border-divider [&_th]:px-3.5 [&_th]:py-3 [&_th]:text-left [&_tr:last-child>*]:border-b-0">
                  {(Object.keys(COMPLAINT_RULES) as ComplaintTarget[]).map((t) => (
                    <tr key={t}>
                      <th scope="row" className="font-semibold">{MATRIX_ROWS[t]}</th>
                      {MATRIX_COLS.map((col) =>
                        col !== "accused" && COMPLAINT_ACCESS[t].includes(col) ? (
                          <td key={col} className="whitespace-nowrap font-bold text-success">✓ দেখবেন</td>
                        ) : (
                          <td key={col} className="whitespace-nowrap font-semibold text-[#B91C1C]">✗ না</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-[13px] text-muted">
              প্রতিটি নোট ও সিদ্ধান্ত কে কখন দিয়েছেন তা সংরক্ষিত থাকে। দায়িত্ব দিতে: সুপার অ্যাডমিন ব্যবহারকারীর permissions-এ &quot;complaints&quot; যোগ করবেন।
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
