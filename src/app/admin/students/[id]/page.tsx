import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FEE_STATUS } from "@/components/admin/sample-data";
import { ProfileTabs } from "@/components/admin/students/ProfileTabs";
import { AdminPageHeader, Badge, Callout, Panel, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { ButtonLink } from "@/components/ui/Button";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { requireRole } from "@/lib/auth/session";
import { formatTaka, toBn } from "@/lib/bn";
import { getStudent } from "@/lib/data/students";
import { latestResultFor } from "@/lib/data/results";
import { IssueLogin } from "@/components/admin/IssueLogin";
import { issueGuardianLogin } from "@/lib/actions/logins";
import { formatPhone } from "@/lib/phone";

type Props = { params: Promise<{ id: string }>; searchParams?: Promise<{ saved?: string }> };

async function load(params: Props["params"]) {
  await requireRole(["school_admin", "staff"], "/admin/students");
  return getStudent(decodeURIComponent((await params).id));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load(params);
  return { title: r ? r.student.name : "শিক্ষার্থীর প্রোফাইল" };
}

const fmtDate = (d: string | Date | null) =>
  d ? toBn(new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" }).replace(/\//g, "-")) : "—";

export default async function StudentProfilePage({ params, searchParams }: Props) {
  const r = await load(params);
  const saved = (await searchParams)?.saved;
  if (!r) notFound();
  const { student: st, invoices, due, attendance } = r;
  const latest = await latestResultFor(st);
  const s = { ...st, cls: CLASS_LABELS[st.classLevel - 1] ?? toBn(st.classLevel), roll: st.roll === null ? "—" : toBn(st.roll) };

  const details: [string, string][] = [
    ["শিক্ষার্থী আইডি", toBn(st.studentCode)],
    ["জন্ম তারিখ", fmtDate(st.dateOfBirth)],
    ["লিঙ্গ", st.gender ?? "—"],
    ["অভিভাবক", st.guardianName ?? "—"],
    ["অভিভাবকের মোবাইল", st.guardianPhone ? toBn(formatPhone(st.guardianPhone)) : "—"],
    ["ঠিকানা", st.address ?? "—"],
  ];

  return (
    <>
      <AdminPageHeader
        title="শিক্ষার্থীর প্রোফাইল"
        subtitle={
          <>
            <Link href="/admin/students">শিক্ষার্থী তালিকা</Link> › {s.name}
          </>
        }
        actions={
          <>
            <ButtonLink size="sm" variant="outline" href={`/admin/students/${encodeURIComponent(st.studentCode)}/edit`}>
              তথ্য সম্পাদনা
            </ButtonLink>
            <ButtonLink size="sm" href="/admin/id-cards">আইডি কার্ড প্রিন্ট</ButtonLink>
          </>
        }
      />
      {saved && <Callout tone="success">তথ্য সংরক্ষিত হয়েছে।</Callout>}
      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[1_1_320px] flex-col gap-3.5">
          <div className="flex items-center gap-4">
            <PictureSlot label="শিক্ষার্থীর ছবি" className="size-[88px] rounded-[22px] text-xs" />
            <div>
              <h2 className="text-2xl">{s.name}</h2>
              <div className="text-muted">
                {s.cls} শ্রেণি · শাখা {s.section} · রোল {s.roll}
              </div>
              <div className="mt-1.5">
                {st.status === "active" ? <Badge tone="success">নিয়মিত</Badge> : <Badge tone="neutral">{st.status === "left" ? "স্কুল ছেড়েছে" : st.status === "graduated" ? "উত্তীর্ণ" : st.status}</Badge>}
              </div>
            </div>
          </div>
          <dl className="m-0">
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-divider py-[9px] text-[15px]">
                <dt className="text-muted">{k}</dt>
                <dd className="m-0 text-right font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-1.5">
            <b className="text-[15px]">অভিভাবক অ্যাপ</b>
            <span className="text-sm text-muted">
              {st.guardianUserId ? "অভিভাবকের লগইন আছে।" : "অভিভাবকের মোবাইল নম্বর দিয়ে লগইন তৈরি করুন।"} একই নম্বরের সব সন্তান একই অ্যাপে দেখা যাবে।
            </span>
            <IssueLogin action={issueGuardianLogin.bind(null, st.id)} hasLogin={!!st.guardianUserId} label="অভিভাবকের লগইন" />
          </div>
        </Panel>
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5">
          <StatGrid min={160}>
            <StatCard label="উপস্থিতি" value={attendance === null ? "—" : `${toBn(attendance)}%`} />
            <StatCard label={latest ? `GPA (${latest.exam.name})` : "GPA"} value={latest ? toBn(latest.result.gpa.toFixed(2)) : "—"} />
            <StatCard label="শ্রেণিতে অবস্থান" value={latest ? toBn(latest.result.position) : "—"} />
            <StatCard
              label="বকেয়া ফি"
              value={formatTaka(due)}
              valueClassName={due === 0 ? "text-success" : "text-[#B91C1C]"}
            />
          </StatGrid>
          <Panel>
            <ProfileTabs title={latest ? `${latest.exam.name} ${toBn(latest.exam.year)}` : null} subjects={latest?.result.subjects ?? []} />
          </Panel>
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">ফি ইতিহাস</h2>
            <Table minWidth={480}>
              <thead>
                <tr>
                  <Th className="w-[34%]">বিবরণ</Th>
                  <Th className="w-[22%] text-right">পরিমাণ</Th>
                  <Th className="w-[20%]">মাধ্যম</Th>
                  <Th className="w-[24%]">অবস্থা</Th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((f) => {
                  const status = f.paidAmount >= f.amount ? "paid" : f.paidAmount > 0 ? "partial" : "due";
                  return (
                    <tr key={f.id}>
                      <th scope="row" className="font-semibold">
                        {f.title}
                      </th>
                      <td className="text-right!">{formatTaka(f.amount)}</td>
                      <td>{f.method ?? "—"}</td>
                      <td>
                        <Badge tone={FEE_STATUS[status].tone}>{FEE_STATUS[status].label}</Badge>
                      </td>
                    </tr>
                  );
                })}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-muted">
                      কোনো ফি রেকর্ড নেই
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Panel>
        </div>
      </div>
    </>
  );
}
