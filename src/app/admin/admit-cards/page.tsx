import type { Metadata } from "next";
import Link from "next/link";
import { AdmitCards } from "@/components/admin/admit/AdmitCards";
import { AdminPageHeader, Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { PrintButton } from "@/components/ui/PrintButton";
import { setExamFlag } from "@/lib/actions/exams";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { admitData, currentExam, listExams } from "@/lib/data/exams";
import { getSchool } from "@/lib/school";

export const metadata: Metadata = { title: "এডমিট কার্ড" };

type Props = { searchParams: Promise<{ exam?: string; class?: string; section?: string; student?: string }> };

export default async function AdmitCardsPage({ searchParams }: Props) {
  await requireStaffPage("/admin/admit-cards");
  const sp = await searchParams;
  const exams = await listExams();
  const exam = exams.find((e) => e.id === sp.exam) ?? (await currentExam(exams));
  if (!exam) {
    return (
      <>
        <AdminPageHeader title="এডমিট কার্ড" />
        <Panel className="text-muted">
          আগে <Link href="/admin/exams">পরীক্ষা</Link> তৈরি করে সময়সূচি দিন।
        </Panel>
      </>
    );
  }
  const [school, data] = await Promise.all([getSchool(), admitData(exam)]);
  const classes = [...new Set(data.students.map((s) => s.classLevel))];
  const cls = Number(sp.class) || classes[0] || 1;
  const sections = [...new Set(data.students.filter((s) => s.classLevel === cls).map((s) => s.section))];
  const section = sp.section && sections.includes(sp.section) ? sp.section : (sections[0] ?? "ক");
  const list = data.students.filter((s) => s.classLevel === cls && s.section === section);
  const selected = list.find((s) => s.studentCode === sp.student) ?? list[0] ?? null;

  return (
    <>
      <AdminPageHeader
        title="এডমিট কার্ড"
        subtitle={`${exam.name} ${toBn(exam.year)} · প্রবেশপত্র তৈরি ও বিতরণ`}
        actions={
          <>
            <PrintButton label="এই কার্ড প্রিন্ট" />
            <form action={setExamFlag.bind(null, exam.id, "admitPublished", !exam.admitPublished)}>
              <Button type="submit" size="sm" variant={exam.admitPublished ? "outline" : "primary"}>
                {exam.admitPublished ? "অ্যাপ থেকে সরান" : "অ্যাপে প্রকাশ করুন"}
              </Button>
            </form>
          </>
        }
      />
      <AdmitCards school={school} exam={exam} students={list} selected={selected} schedule={data.schedule} cls={cls} section={section} sections={sections} />
    </>
  );
}
