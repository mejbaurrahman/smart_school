import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FEE_STATUS, STUDENTS, findStudent } from "@/components/admin/sample-data";
import { ProfileTabs } from "@/components/admin/students/ProfileTabs";
import { AdminPageHeader, Badge, Panel, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { toBn } from "@/lib/bn";

export function generateStaticParams() {
  return STUDENTS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = findStudent((await params).id);
  return { title: s ? s.name : "শিক্ষার্থীর প্রোফাইল" };
}

const FEE_HISTORY = [
  { month: "ডিসেম্বর ২০২৬", amount: "৳ ২,৩০০", method: "বিকাশ" },
  { month: "নভেম্বর ২০২৬", amount: "৳ ১,৫০০", method: "বিকাশ" },
  { month: "অক্টোবর ২০২৬", amount: "৳ ১,৫০০", method: "নগদ" },
  { month: "সেপ্টেম্বর ২০২৬", amount: "৳ ২,১০০", method: "নগদ" },
];

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const s = findStudent((await params).id);
  if (!s) notFound();

  const details: [string, string][] = [
    ["শিক্ষার্থী আইডি", toBn(s.id)],
    ["জন্ম তারিখ", "১৪ মার্চ ২০১৪"],
    ["রক্তের গ্রুপ", "B+"],
    ["পিতা", "[নাম]"],
    ["মাতা", "[নাম]"],
    ["অভিভাবকের মোবাইল", s.guardianPhone],
    ["ঠিকানা", "মিরপুর ১০, ঢাকা"],
    ["স্কুল বাস", "বাস ০৩ · মিরপুর রুট"],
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
            <Button size="sm" variant="outline">অভিভাবককে মেসেজ</Button>
            <ButtonLink size="sm" href="/admin/id-cards">আইডি কার্ড প্রিন্ট</ButtonLink>
          </>
        }
      />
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
                <Badge tone="success">নিয়মিত</Badge>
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
        </Panel>
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5">
          <StatGrid min={160}>
            <StatCard label="এ বছরের উপস্থিতি" value={`${toBn(s.attendance)}%`} />
            <StatCard label="বার্ষিক GPA" value="৫.০০" />
            <StatCard label="শ্রেণিতে অবস্থান" value="২য়" />
            <StatCard
              label="বকেয়া ফি"
              value={s.fee === "paid" ? "৳ ০" : "৳ ১,৫০০"}
              valueClassName={s.fee === "paid" ? "text-success" : "text-[#B91C1C]"}
            />
          </StatGrid>
          <Panel>
            <ProfileTabs />
          </Panel>
          <Panel className="flex flex-col gap-3.5">
            <h2 className="text-xl">ফি ইতিহাস</h2>
            <Table minWidth={480}>
              <thead>
                <tr>
                  <Th className="w-[34%]">মাস</Th>
                  <Th className="w-[22%] text-right">পরিমাণ</Th>
                  <Th className="w-[20%]">মাধ্যম</Th>
                  <Th className="w-[24%]">অবস্থা</Th>
                </tr>
              </thead>
              <tbody>
                {FEE_HISTORY.map((f) => (
                  <tr key={f.month}>
                    <th scope="row" className="font-semibold">{f.month}</th>
                    <td className="text-right!">{f.amount}</td>
                    <td>{f.method}</td>
                    <td>
                      <Badge tone={FEE_STATUS.paid.tone}>{FEE_STATUS.paid.label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Panel>
        </div>
      </div>
    </>
  );
}
