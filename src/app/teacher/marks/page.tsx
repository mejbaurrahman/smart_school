import type { Metadata } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { BackLink, ScreenBody, ScreenTitle, TopBar } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { MarksEntry } from "@/components/teacher/MarksEntry";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";
import { listExams, subjectsFor } from "@/lib/data/exams";
import { roster, teacherContext, teachingLoad } from "@/lib/data/teacher";

export const metadata: Metadata = { title: "নম্বর এন্ট্রি" };

const sel = "box-border h-11 w-full min-w-0 rounded-xl border border-line-strong bg-white px-2.5 font-sans text-sm font-semibold text-ink";

export default async function MarksPage({ searchParams }: { searchParams: Promise<{ exam?: string; c?: string; s?: string }> }) {
  const { me } = await teacherContext("/teacher/marks");
  const [{ load, open }, exams] = await Promise.all([teachingLoad(me?.id ?? null), listExams()]);
  const q = await searchParams;
  if (exams.length === 0 || load.length === 0) {
    return (
      <ScreenBody>
        <ScreenTitle back="/teacher" title="নম্বর এন্ট্রি" />
        <p className="text-[15px] text-muted">{exams.length === 0 ? "এখনো কোনো পরীক্ষা তৈরি হয়নি।" : "আপনার কোনো ক্লাস পাওয়া যায়নি।"}</p>
      </ScreenBody>
    );
  }
  const exam = exams.find((e) => e.id === q.exam) ?? exams.find((e) => !e.resultsPublished) ?? exams[0];
  const cur = load.find((l) => `${l.classLevel}|${l.section}` === q.c) ?? load[0];
  const allSubjects = await subjectsFor(cur.classLevel);
  const mine = open ? allSubjects : allSubjects.filter((s) => cur.subjects.includes(s.name));
  const subjects = mine.length ? mine : allSubjects;
  const subject = subjects.find((s) => s.name === q.s) ?? subjects[0];

  const students = await roster(cur);
  const marks =
    subject && students.length
      ? await db
          .select()
          .from(schema.marks)
          .where(and(eq(schema.marks.examId, exam.id), eq(schema.marks.subject, subject.name), inArray(schema.marks.studentId, students.map((s) => s.id))))
      : [];
  const byStudent = new Map(marks.map((m) => [m.studentId, m]));

  return (
    <>
      <TopBar className="gap-3 pb-3.5">
        <div className="flex items-center gap-3">
          <BackLink href="/teacher" onCanvas={false} />
          <h1 className="text-xl font-bold">নম্বর এন্ট্রি</h1>
        </div>
        <form className="grid grid-cols-3 gap-2" action="/teacher/marks">
          <label className="flex min-w-0 flex-col gap-1 text-xs text-muted">
            পরীক্ষা
            <select name="exam" defaultValue={exam.id} className={sel}>
              {exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} {toBn(e.year)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs text-muted">
            শ্রেণি
            <select name="c" defaultValue={`${cur.classLevel}|${cur.section}`} className={sel}>
              {load.map((l) => (
                <option key={`${l.classLevel}|${l.section}`} value={`${l.classLevel}|${l.section}`}>
                  {CLASS_LABELS[l.classLevel - 1]} ({l.section})
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs text-muted">
            বিষয়
            <select name="s" defaultValue={subject?.name} className={sel}>
              {subjects.map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="col-span-3 h-10 rounded-xl border border-teacher bg-white text-sm font-semibold text-teacher">
            দেখুন
          </button>
        </form>
      </TopBar>
      {subject ? (
        <MarksEntry
          key={`${exam.id}|${cur.classLevel}|${cur.section}|${subject.name}`}
          examId={exam.id}
          classLevel={cur.classLevel}
          section={cur.section}
          subject={subject.name}
          wMax={subject.writtenMax}
          mMax={subject.mcqMax}
          locked={exam.resultsPublished}
          rows={students.map((s) => ({ ...s, written: byStudent.get(s.id)?.written ?? null, mcq: byStudent.get(s.id)?.mcq ?? null }))}
        />
      ) : (
        <p className="px-4 py-3 text-[15px] text-muted">এই শ্রেণির জন্য কোনো বিষয় যোগ করা হয়নি।</p>
      )}
    </>
  );
}
