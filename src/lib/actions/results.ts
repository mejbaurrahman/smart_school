"use server";

import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { parseNumber } from "@/lib/dates";
import { classResults } from "@/lib/data/results";

export type LookupState = {
  error?: string;
  result?: {
    name: string;
    classLevel: number;
    section: string;
    roll: number | null;
    exam: string;
    gpa: number;
    letter: string;
    position: number;
    subjects: { subject: string; total: number; max: number; pct: number }[];
  };
};

/** Public result lookup: published exams only, by class + roll (+ section when needed). */
export async function lookupResult(_prev: LookupState, form: FormData): Promise<LookupState> {
  const examId = String(form.get("exam") ?? "");
  const classLevel = parseNumber(String(form.get("classLevel") ?? ""));
  const roll = parseNumber(String(form.get("roll") ?? ""));
  const section = String(form.get("section") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(examId)) return { error: "পরীক্ষা বেছে নিন।" };
  if (!Number.isInteger(classLevel) || !Number.isInteger(roll)) return { error: "শ্রেণি ও রোল নম্বর দিন।" };
  const [exam] = await db.select().from(schema.exams).where(and(eq(schema.exams.id, examId), eq(schema.exams.resultsPublished, true)));
  if (!exam) return { error: "এই পরীক্ষার ফলাফল এখনো প্রকাশ হয়নি।" };
  const matches = (await classResults(exam.id, classLevel)).filter((r) => r.roll === roll && (!section || r.section === section));
  if (matches.length === 0) return { error: "এই রোলের কোনো ফলাফল পাওয়া যায়নি।" };
  if (matches.length > 1) return { error: "এই রোল একাধিক শাখায় আছে — শাখা বেছে নিন।" };
  const r = matches[0];
  return {
    result: {
      name: r.name,
      classLevel,
      section: r.section,
      roll: r.roll,
      exam: `${exam.name} ${exam.year}`,
      gpa: r.gpa,
      letter: r.letter,
      position: r.position,
      subjects: r.subjects.map(({ subject, total, max, pct }) => ({ subject, total, max, pct })),
    },
  };
}
