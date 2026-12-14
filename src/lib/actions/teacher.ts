"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";
import { toBn } from "@/lib/bn";
import { parseNumber } from "@/lib/dates";
import { mayTeach, roster } from "@/lib/data/teacher";
import { logAction } from "./guard";

export type TeacherFormState = { error?: string; ok?: string };

/** Save written + MCQ marks for one class-section and subject. Locked once results are published. */
export async function saveMarks(examId: string, classLevel: number, section: string, subject: string, _prev: TeacherFormState, form: FormData): Promise<TeacherFormState> {
  const user = await requireRole(["school_admin", "staff", "teacher"]);
  if (!(await mayTeach(user, { classLevel, section }, subject))) return { error: "এই বিষয়ের নম্বর দেওয়ার অনুমতি আপনার নেই।" };
  const [exam] = await db.select().from(schema.exams).where(eq(schema.exams.id, examId));
  if (!exam) return { error: "পরীক্ষা পাওয়া যায়নি।" };
  if (exam.resultsPublished) return { error: "ফলাফল প্রকাশ হয়ে গেছে — এখন নম্বর বদলানো যাবে না।" };

  const subjects = await db.select().from(schema.subjects).where(eq(schema.subjects.name, subject));
  const sub = subjects.find((s) => classLevel >= s.classFrom && classLevel <= s.classTo);
  const wMax = sub?.writtenMax ?? 70;
  const mMax = sub?.mcqMax ?? 30;

  const students = await roster({ classLevel, section });
  const rows: { studentId: string; written: number; mcq: number }[] = [];
  for (const s of students) {
    const w = String(form.get(`w.${s.id}`) ?? "").trim();
    const m = String(form.get(`m.${s.id}`) ?? "").trim();
    if (w === "" && m === "") continue;
    const wn = w === "" ? 0 : parseNumber(w);
    const mn = m === "" ? 0 : parseNumber(m);
    if (!Number.isInteger(wn) || wn < 0 || wn > wMax || !Number.isInteger(mn) || mn < 0 || mn > mMax) {
      return { error: `${s.name}: লিখিত ০–${toBn(wMax)} ও MCQ ০–${toBn(mMax)}-এর মধ্যে পূর্ণসংখ্যা দিন।` };
    }
    rows.push({ studentId: s.id, written: wn, mcq: mn });
  }
  if (rows.length === 0) return { error: "কোনো নম্বর লেখা হয়নি।" };

  await db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: schema.marks.id, studentId: schema.marks.studentId })
      .from(schema.marks)
      .where(and(eq(schema.marks.examId, examId), eq(schema.marks.subject, subject), inArray(schema.marks.studentId, rows.map((r) => r.studentId))));
    const byStudent = new Map(existing.map((e) => [e.studentId, e.id]));
    for (const r of rows) {
      const id = byStudent.get(r.studentId);
      if (id) await tx.update(schema.marks).set({ written: r.written, mcq: r.mcq }).where(eq(schema.marks.id, id));
      else await tx.insert(schema.marks).values({ examId, subject, ...r });
    }
  });
  await logAction(user.id, "update", "marks", null, { examId, classLevel, section, subject, rows: rows.length });
  revalidatePath("/admin/exams");
  revalidatePath("/teacher/marks");
  const missing = students.length - rows.length;
  return { ok: `${toBn(rows.length)} জনের নম্বর সংরক্ষিত হয়েছে${missing ? ` · বাকি ${toBn(missing)} জন` : ""}।` };
}

/** Give homework to one class-section. */
export async function addHomework(_prev: TeacherFormState, form: FormData): Promise<TeacherFormState> {
  const user = await requireRole(["school_admin", "staff", "teacher"]);
  const [cls, section] = String(form.get("class") ?? "").split("|");
  const classLevel = Number(cls);
  const subject = String(form.get("subject") ?? "").trim();
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const due = String(form.get("due") ?? "");
  if (!Number.isInteger(classLevel) || !section) return { error: "শ্রেণি বেছে নিন।" };
  if (!subject) return { error: "বিষয় লিখুন।" };
  if (!title || title.length > 200) return { error: "শিরোনাম লিখুন (২০০ অক্ষরের মধ্যে)।" };
  if (!(await mayTeach(user, { classLevel, section }))) return { error: "এই শ্রেণিতে আপনার ক্লাস নেই।" };
  let dueAt: Date | null = null;
  if (due) {
    dueAt = new Date(`${due}+06:00`);
    if (Number.isNaN(dueAt.getTime())) return { error: "জমার সময় সঠিক নয়।" };
    if (dueAt.getTime() < Date.now()) return { error: "জমার সময় ভবিষ্যতে হতে হবে।" };
  }
  const [me] = await db.select({ id: schema.staff.id }).from(schema.staff).where(eq(schema.staff.userId, user.id));
  const [row] = await db
    .insert(schema.homework)
    .values({ classLevel, section, subject, title, body: body || null, dueAt, staffId: me?.id ?? null, notifyGuardians: form.get("notify") === "on" })
    .returning();
  await logAction(user.id, "create", "homework", row.id, { classLevel, section, subject, title });
  revalidatePath("/teacher/homework");
  revalidatePath("/app");
  return { ok: "হোমওয়ার্ক পাঠানো হয়েছে — অভিভাবকের অ্যাপে দেখা যাবে।" };
}
