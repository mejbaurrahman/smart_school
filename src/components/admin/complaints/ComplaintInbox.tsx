"use client";

import { useState } from "react";
import { Badge, Panel, type Tone } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import {
  COMPLAINT_ACCESS,
  COMPLAINT_RULES,
  ROLE_LABELS,
  canViewComplaint,
  type ComplaintTarget,
  type ViewerRole,
} from "@/components/complaint/rules";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

type Complaint = {
  id: string;
  date: string;
  target: ComplaintTarget;
  against: string;
  guardianOf?: string;
  by: string;
  title: string;
  body: string;
  status: string;
  tone: Tone;
  log: [string, string][];
};

const COMPLAINTS: Complaint[] = [
  {
    id: "CMP-০১৩২", date: "১১ ডিসে", target: "teacher", against: "জাহিদ হাসান", by: "অভিভাবক (৮ম শ্রেণি)",
    title: "ক্লাসে নিয়মিত দেরিতে আসেন",
    body: "গত দুই সপ্তাহে ইতিহাস ক্লাস অন্তত পাঁচ দিন ১৫–২০ মিনিট দেরিতে শুরু হয়েছে। ফলে সিলেবাস শেষ হচ্ছে না।",
    status: "তদন্তাধীন", tone: "warn",
    log: [["অভিযোগ জমা হয়েছে", "১১ ডিসে"], ["প্রধান শিক্ষক দেখেছেন", "১১ ডিসে"], ["তদন্ত শুরু", "১২ ডিসে"]],
  },
  {
    id: "CMP-০১২৯", date: "০৯ ডিসে", target: "head", against: "প্রধান শিক্ষক", by: "অভিভাবক (৫ম শ্রেণি)",
    title: "ভর্তি ফি নিয়ে অস্বচ্ছতা",
    body: "রসিদের পরিমাণের চেয়ে বেশি টাকা নেওয়া হয়েছে বলে অভিযোগ। রসিদের ছবি সংযুক্ত।",
    status: "নতুন", tone: "danger",
    log: [["অভিযোগ জমা হয়েছে", "০৯ ডিসে"], ["সভাপতির কাছে পাঠানো হয়েছে", "০৯ ডিসে"]],
  },
  {
    id: "CMP-০১৩৫", date: "১২ ডিসে", target: "student", against: "মাহির চৌধুরী (৯ম)", guardianOf: "mahir", by: "শ্রেণি শিক্ষক",
    title: "সহপাঠীকে উত্যক্ত করা",
    body: "টিফিনের সময় একজন সহপাঠীকে বারবার উত্যক্ত করেছে। দুইজন শিক্ষার্থী সাক্ষী আছে।",
    status: "অভিভাবককে জানানো হয়েছে", tone: "brand",
    log: [["অভিযোগ জমা হয়েছে", "১২ ডিসে"], ["অভিযোগ ব্যবস্থাপনা শিক্ষক দায়িত্ব নিয়েছেন", "১২ ডিসে"], ["অভিভাবক সভার তারিখ: ১৫ ডিসে", "১২ ডিসে"]],
  },
  {
    id: "CMP-০১২৪", date: "০৫ ডিসে", target: "student", against: "রাফি আহমেদ (৭ম)", guardianOf: "rafi", by: "লাইব্রেরিয়ান",
    title: "লাইব্রেরির বই নষ্ট করা",
    body: "ফেরত দেওয়া বইয়ের কয়েকটি পাতা ছেঁড়া পাওয়া গেছে।",
    status: "নিষ্পন্ন", tone: "success",
    log: [["অভিযোগ জমা হয়েছে", "০৫ ডিসে"], ["অভিভাবক জরিমানা পরিশোধ করেছেন", "০৭ ডিসে"], ["নিষ্পত্তি করা হয়েছে", "০৭ ডিসে"]],
  },
  {
    id: "CMP-০১২০", date: "০২ ডিসে", target: "teacher", against: "রবিউল ইসলাম", by: "অভিভাবক (৯ম শ্রেণি)",
    title: "প্রাইভেট পড়ার জন্য চাপ",
    body: "ক্লাসে কম নম্বর দিয়ে প্রাইভেট পড়ার জন্য চাপ দেওয়া হচ্ছে বলে অভিযোগ।",
    status: "তদন্তাধীন", tone: "warn",
    log: [["অভিযোগ জমা হয়েছে", "০২ ডিসে"], ["তদন্ত কমিটি গঠন", "০৪ ডিসে"]],
  },
];

/** Demo logins; in production the role comes from the signed-in user. */
const DEMO_ROLES: { role: ViewerRole; label: string; childId?: string }[] = [
  { role: "president", label: "সভাপতি" },
  { role: "head", label: "প্রধান শিক্ষক" },
  { role: "cmt", label: "অভিযোগ ব্যবস্থাপনা শিক্ষক" },
  { role: "guardian", label: "অভিভাবক (রাফির)", childId: "rafi" },
  { role: "teacher", label: "সাধারণ শিক্ষক (জাহিদ হাসান)" },
];

const MATRIX_ROWS: Record<ComplaintTarget, string> = {
  teacher: "শিক্ষকের বিরুদ্ধে",
  head: "প্রধান শিক্ষকের বিরুদ্ধে",
  student: "শিক্ষার্থীর বিরুদ্ধে",
  other: "অন্যান্য (স্টাফ / সুবিধা)",
};

const MATRIX_COLS: (keyof typeof ROLE_LABELS | "accused")[] = ["president", "head", "cmt", "guardian", "accused"];

function actionsFor(role: ViewerRole, c?: Complaint): [string, boolean][] {
  if (role === "guardian") return [["মন্তব্য লিখুন", false], ["সভার সময় নিশ্চিত করুন", true]];
  if (role === "president" && c?.target === "head")
    return [["তদন্ত কমিটি গঠন", true], ["প্রধান শিক্ষকের ব্যাখ্যা চান", false], ["নিষ্পত্তি করুন", false]];
  return [["মন্তব্য / নোট", false], ["শুনানির তারিখ দিন", false], ["নিষ্পত্তি করুন", true]];
}

export function ComplaintInbox() {
  const [demo, setDemo] = useState(0);
  const [selId, setSelId] = useState("CMP-০১৩২");
  const viewer = DEMO_ROLES[demo];

  const visible = COMPLAINTS.filter((c) => canViewComplaint(viewer.role, c, { childId: viewer.childId }));
  const sel = visible.find((c) => c.id === selId) ?? visible[0];
  const viewers = sel
    ? COMPLAINT_ACCESS[sel.target].map((k) =>
        k === "guardian" ? `${sel.against.split(" (")[0]}-এর অভিভাবক` : ROLE_LABELS[k as keyof typeof ROLE_LABELS],
      )
    : [];

  return (
    <>
      <Panel className="flex flex-wrap items-center gap-3 border-0 bg-ink px-5 py-[18px] text-white">
        <span className="font-semibold">ডেমো: এই আইডিতে লগইন করে দেখুন →</span>
        <div role="radiogroup" aria-label="ডেমো লগইন" className="flex flex-wrap gap-2">
          {DEMO_ROLES.map((r, i) => (
            <button
              key={r.label}
              type="button"
              role="radio"
              aria-checked={i === demo}
              onClick={() => setDemo(i)}
              className={cn(
                "h-[42px] rounded-full border px-3.5 font-sans text-sm font-semibold",
                i === demo ? "border-accent bg-accent text-ink" : "border-[#3B4468] bg-transparent text-white hover:border-on-dark",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </Panel>

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[1_1_380px] flex-col gap-2.5 p-[18px]">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg">অভিযোগ ({toBn(visible.length)})</h2>
            <span className="text-[13px] text-muted">{viewer.label}</span>
          </div>
          {visible.length === 0 && (
            <div className="flex flex-col items-center rounded-[14px] bg-canvas p-6 text-center leading-[1.7] text-muted">
              <Icon name="lock" size={28} />
              এই আইডিতে কোনো অভিযোগ দেখার অনুমতি নেই।
              <br />
              সাধারণ শিক্ষকরা অভিযোগ জমা দিতে পারেন, কিন্তু দেখতে পারেন না।
            </div>
          )}
          {visible.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === sel?.id}
              onClick={() => setSelId(c.id)}
              className={cn(
                "flex flex-col gap-1.5 rounded-[14px] border-2 px-3.5 py-3 text-left font-sans text-ink",
                c.id === sel?.id ? "border-brand bg-brand-soft" : "border-transparent bg-canvas",
              )}
            >
              <span className="flex justify-between gap-2 text-xs text-muted">
                <span>
                  {c.id} · {c.date}
                </span>
                <Badge tone={c.tone} className="px-2 py-0.5 text-xs">{c.status}</Badge>
              </span>
              <span className="text-[15px] font-bold">{c.title}</span>
              <span className="text-[13px] text-body">
                বিরুদ্ধে: <b>{c.against}</b> ({COMPLAINT_RULES[c.target].label})
              </span>
            </button>
          ))}
        </Panel>

        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          {sel && (
            <Panel className="flex flex-col gap-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <div className="text-[13px] text-muted">
                    {sel.id} · জমা দিয়েছেন: {sel.by}
                  </div>
                  <h2 className="text-2xl">{sel.title}</h2>
                </div>
                <Badge tone={sel.tone} className="self-start px-3 py-1.5 text-sm">{sel.status}</Badge>
              </div>
              <p className="m-0 text-base leading-[1.8] text-body">{sel.body}</p>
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
                  {sel.log.map(([t, d]) => (
                    <li key={t} className="flex gap-3 text-sm">
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand" />
                      <span className="flex-1">{t}</span>
                      <span className="text-muted">{d}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-wrap gap-2.5 border-t border-divider pt-4">
                {actionsFor(viewer.role, sel).map(([n, primary]) => (
                  <Button key={n} size="sm" variant={primary ? "primary" : "outline"} className="px-4 text-sm">
                    {n}
                  </Button>
                ))}
              </div>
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
              প্রতিটি অভিযোগ খোলা, মন্তব্য ও সিদ্ধান্ত অডিট লগে সংরক্ষিত থাকে — কে কখন দেখেছেন তা সভাপতি দেখতে পারেন।
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
