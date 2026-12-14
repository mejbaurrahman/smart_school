import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { AdminPageHeader, Panel, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { PrintButton } from "@/components/ui/PrintButton";
import { db, schema } from "@/db";
import { grade } from "@/lib/academic";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { classResults } from "@/lib/data/results";

export const metadata: Metadata = { title: "ফলাফলের তালিকা" };

export default async function ResultSheetPage({ searchParams }: { searchParams: Promise<{ exam?: string; class?: string }> }) {
  await requireStaffPage("/admin/exams");
  const sp = await searchParams;
  const cls = Math.min(10, Math.max(1, Number(sp.class) || 1));
  const [exam] =
    sp.exam && /^[0-9a-f-]{36}$/i.test(sp.exam)
      ? await db.select().from(schema.exams).where(eq(schema.exams.id, sp.exam))
      : await db.select().from(schema.exams).orderBy(desc(schema.exams.resultsPublished), desc(schema.exams.startsOn)).limit(1);
  if (!exam) notFound();
  const results = (await classResults(exam.id, cls)).sort((a, b) => a.position - b.position);
  const subjects = [...new Set(results.flatMap((r) => r.subjects.map((s) => s.subject)))];

  return (
    <>
      <AdminPageHeader
        title={`ফলাফলের তালিকা — ${CLASS_LABELS[cls - 1]} শ্রেণি`}
        subtitle={
          <>
            <Link href={`/admin/exams?exam=${exam.id}`}>পরীক্ষা</Link> › {exam.name} {toBn(exam.year)}
          </>
        }
        actions={<PrintButton />}
      />
      <form className="flex flex-wrap items-center gap-2 print:hidden">
        <input type="hidden" name="exam" value={exam.id} />
        {CLASS_LABELS.map((l, i) => (
          <button
            key={l}
            name="class"
            value={i + 1}
            className={`h-10 min-w-12 rounded-xl border px-3 font-semibold ${i + 1 === cls ? "border-brand bg-brand text-white" : "border-line-strong bg-white"}`}
          >
            {l}
          </button>
        ))}
      </form>
      <Panel className="print-area">
        {results.length === 0 ? (
          <p className="text-muted">এই শ্রেণির এখনো কোনো নম্বর নেই।</p>
        ) : (
          <Table minWidth={420 + subjects.length * 90}>
            <thead>
              <tr>
                <Th>মেধা</Th>
                <Th>রোল</Th>
                <Th>নাম</Th>
                {subjects.map((s) => (
                  <Th key={s} className="text-right">
                    {s}
                  </Th>
                ))}
                <Th className="text-right">মোট</Th>
                <Th className="text-right">GPA</Th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.studentId}>
                  <td className="font-bold">{toBn(r.position)}</td>
                  <td>
                    {r.roll === null ? "—" : toBn(r.roll)} ({r.section})
                  </td>
                  <th scope="row" className="font-semibold">{r.name}</th>
                  {subjects.map((s) => {
                    const m = r.subjects.find((x) => x.subject === s);
                    return (
                      <td key={s} className="text-right!">
                        {m ? (
                          <>
                            {toBn(m.total)} <span className="text-xs text-muted">{grade(m.pct).g}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    );
                  })}
                  <td className="text-right! font-semibold">{toBn(r.total)}</td>
                  <td className="text-right! font-bold">
                    {toBn(r.gpa.toFixed(2))} ({r.letter})
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
