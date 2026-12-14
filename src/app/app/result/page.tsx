import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { NoChild } from "@/components/parent/NoChild";
import { ParentTabs } from "@/components/parent/ParentTabs";
import { ResultView, type ExamResult } from "@/components/parent/ResultView";
import { toBn } from "@/lib/bn";
import { guardianContext } from "@/lib/data/guardian";
import { classResults, publishedExams } from "@/lib/data/results";

export const metadata: Metadata = { title: "ফলাফল" };

export default async function ResultPage() {
  const { child } = await guardianContext("/app/result");
  let results: ExamResult[] = [];
  if (child) {
    const exams = (await publishedExams()).slice(0, 4);
    const all = await Promise.all(exams.map((e) => classResults(e.id, child.classLevel)));
    results = exams.flatMap((e, i) => {
      const r = all[i].find((x) => x.studentId === child.id);
      return r ? [{ exam: `${e.name} ${toBn(e.year)}`, gpa: r.gpa, letter: r.letter, position: r.position, classSize: all[i].length, subjects: r.subjects }] : [];
    });
  }
  return (
    <>
      <ScreenBody>
        <ScreenTitle back="/app" title="ফলাফল" sub={child?.name} />
        {child ? <ResultView results={results} name={child.name} /> : <NoChild />}
      </ScreenBody>
      <ParentTabs active="/app/result" />
    </>
  );
}
