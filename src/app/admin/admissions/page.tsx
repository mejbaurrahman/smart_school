import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { Review } from "@/components/admin/admissions/Review";
import { AdminPageHeader, Badge, Panel, StatCard, StatGrid } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { db, schema } from "@/db";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { bnDate } from "@/lib/dates";
import { formatPhone } from "@/lib/phone";

export const metadata: Metadata = { title: "ভর্তি আবেদন" };

const STATUS = {
  new: { tone: "warn", label: "নতুন" },
  accepted: { tone: "success", label: "ভর্তি হয়েছে" },
  rejected: { tone: "neutral", label: "বাতিল" },
} as const;

const LABELS: Record<string, string> = {
  nameEn: "ইংরেজি নাম",
  dateOfBirth: "জন্ম তারিখ",
  birthRegNo: "জন্ম নিবন্ধন",
  gender: "লিঙ্গ",
  previousSchool: "পূর্ববর্তী স্কুল",
  bloodGroup: "রক্তের গ্রুপ",
  fatherName: "পিতা",
  motherName: "মাতা",
  occupation: "পেশা",
  address: "ঠিকানা",
  bus: "স্কুল বাস",
  trxId: "ফি ট্রানজেকশন",
};

export default async function AdmissionsPage() {
  await requireStaffPage("/admin/admissions");
  const apps = await db.select().from(schema.admissionApplications).orderBy(desc(schema.admissionApplications.createdAt));
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  return (
    <>
      <AdminPageHeader title="ভর্তি আবেদন" subtitle="ওয়েবসাইটের অনলাইন ভর্তি ফর্ম থেকে আসা আবেদন" />
      <StatGrid>
        <StatCard label="নতুন" value={toBn(count("new"))} />
        <StatCard label="ভর্তি হয়েছে" value={toBn(count("accepted"))} />
        <StatCard label="বাতিল" value={toBn(count("rejected"))} />
      </StatGrid>
      {apps.length === 0 && <Panel className="text-muted">এখনো কোনো আবেদন আসেনি।</Panel>}
      {apps.map((a) => {
        const st = STATUS[a.status as keyof typeof STATUS] ?? { tone: "neutral" as const, label: a.status };
        const data = Object.entries(a.data as Record<string, string>).filter(([k]) => LABELS[k]);
        return (
          <Panel key={a.id} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[13px] text-muted">
                  {a.applicationNo ?? "—"} · {bnDate(a.createdAt)}
                </div>
                <h2 className="text-xl">
                  {a.studentName} <span className="text-base font-normal text-muted">— {CLASS_LABELS[a.classLevel - 1]} শ্রেণিতে ভর্তি</span>
                </h2>
                <div className="text-[15px]">
                  অভিভাবক: {a.guardianName ?? "—"} · {a.guardianPhone ? toBn(formatPhone(a.guardianPhone)) : "—"}
                </div>
              </div>
              <Badge tone={st.tone}>{st.label}</Badge>
            </div>
            {data.length > 0 && (
              <dl className="m-0 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-4 gap-y-1.5 text-sm">
                {data.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-muted">{LABELS[k]}</dt>
                    <dd className="m-0 font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {a.status === "new" && <Review id={a.id} />}
          </Panel>
        );
      })}
    </>
  );
}
