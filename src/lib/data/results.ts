import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { gpaOf } from "@/lib/academic";

export type SubjectResult = { subject: string; written: number | null; mcq: number | null; total: number; max: number; pct: number };
export type StudentResult = {
  studentId: string;
  name: string;
  roll: number | null;
  section: string;
  subjects: SubjectResult[];
  total: number;
  gpa: number;
  letter: string;
  position: number;
};

/** Marks are out of the subject's written + MCQ maximum (100 unless set otherwise). */
async function maxima(classLevel: number) {
  const rows = await db.select().from(schema.subjects);
  const map = new Map<string, number>();
  for (const s of rows) if (classLevel >= s.classFrom && classLevel <= s.classTo) map.set(s.name, s.writtenMax + s.mcqMax);
  return map;
}

/** Every student's result in one class for an exam, ranked within the class (all sections). */
export async function classResults(examId: string, classLevel: number): Promise<StudentResult[]> {
  const [students, max] = await Promise.all([
    db
      .select()
      .from(schema.students)
      .where(and(eq(schema.students.classLevel, classLevel), eq(schema.students.status, "active")))
      .orderBy(asc(schema.students.section), asc(schema.students.roll)),
    maxima(classLevel),
  ]);
  if (students.length === 0) return [];
  const marks = await db
    .select()
    .from(schema.marks)
    .where(and(eq(schema.marks.examId, examId), inArray(schema.marks.studentId, students.map((s) => s.id))));
  const results = students
    .map((st) => {
      const subjects = marks
        .filter((m) => m.studentId === st.id)
        .map((m) => {
          const total = (m.written ?? 0) + (m.mcq ?? 0) + (m.practical ?? 0);
          const mx = max.get(m.subject) ?? 100;
          return { subject: m.subject, written: m.written, mcq: m.mcq, total, max: mx, pct: Math.round((total / mx) * 100) };
        })
        .sort((a, b) => a.subject.localeCompare(b.subject, "bn"));
      const { gpa, letter } = gpaOf(subjects.map((s) => s.pct));
      return {
        studentId: st.id,
        name: st.name,
        roll: st.roll,
        section: st.section,
        subjects,
        total: subjects.reduce((a, s) => a + s.total, 0),
        gpa,
        letter,
        position: 0,
      };
    })
    .filter((r) => r.subjects.length > 0);
  const ranked = [...results].sort((a, b) => b.gpa - a.gpa || b.total - a.total);
  ranked.forEach((r, i) => (r.position = i > 0 && ranked[i - 1].gpa === r.gpa && ranked[i - 1].total === r.total ? ranked[i - 1].position : i + 1));
  return results;
}

/** Exams with published results, newest first. */
export function publishedExams() {
  return db
    .select()
    .from(schema.exams)
    .where(eq(schema.exams.resultsPublished, true))
    .orderBy(desc(schema.exams.year), desc(schema.exams.startsOn));
}

export async function studentResult(examId: string, student: { id: string; classLevel: number }) {
  return (await classResults(examId, student.classLevel)).find((r) => r.studentId === student.id) ?? null;
}

/** The latest exam that has any marks for this student (published or not, for staff screens). */
export async function latestResultFor(student: { id: string; classLevel: number }) {
  const exams = await db
    .selectDistinct({ id: schema.exams.id, name: schema.exams.name, year: schema.exams.year, startsOn: schema.exams.startsOn })
    .from(schema.marks)
    .innerJoin(schema.exams, eq(schema.exams.id, schema.marks.examId))
    .where(eq(schema.marks.studentId, student.id))
    .orderBy(desc(schema.exams.startsOn));
  if (exams.length === 0) return null;
  const result = await studentResult(exams[0].id, student);
  return result && { exam: exams[0], result };
}
