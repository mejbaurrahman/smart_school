"use server";

import { and, eq, inArray } from "drizzle-orm";
import { toBn } from "@/lib/bn";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { todayISO } from "@/lib/dates";
import { requireRole } from "@/lib/auth/session";
import { mayTeach } from "@/lib/data/teacher";
import { logAction } from "./guard";

export type RollCallState = { error?: string; ok?: string };
const STATUSES = new Set(["present", "absent", "late", "leave"]);

/** Save a class roll call: one row per student for the day (updates replace earlier marks). */
export async function saveRollCall(classLevel: number, section: string, day: string, _prev: RollCallState, form: FormData): Promise<RollCallState> {
  const user = await requireRole(["school_admin", "staff", "teacher"]);
  if (!(await mayTeach(user, { classLevel, section }))) return { error: "এই শ্রেণিতে আপনার ক্লাস নেই।" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day > todayISO()) return { error: "ভবিষ্যতের তারিখে হাজিরা নেওয়া যাবে না।" };

  const students = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(and(eq(schema.students.status, "active"), eq(schema.students.classLevel, classLevel), eq(schema.students.section, section)));
  const marks = students
    .map((s) => ({ studentId: s.id, status: String(form.get(`s.${s.id}`) ?? "") }))
    .filter((m) => STATUSES.has(m.status)) as { studentId: string; status: "present" | "absent" | "late" | "leave" }[];
  if (marks.length === 0) return { error: "কারও অবস্থা বাছাই করা হয়নি।" };

  await db.transaction(async (tx) => {
    // Keep fingerprint times if a device already recorded the student today.
    const existing = await tx
      .select()
      .from(schema.attendance)
      .where(and(eq(schema.attendance.day, day), inArray(schema.attendance.studentId, marks.map((m) => m.studentId))));
    const byStudent = new Map(existing.map((e) => [e.studentId, e]));
    for (const m of marks) {
      const prev = byStudent.get(m.studentId);
      if (prev) await tx.update(schema.attendance).set({ status: m.status }).where(eq(schema.attendance.id, prev.id));
      else await tx.insert(schema.attendance).values({ studentId: m.studentId, day, status: m.status, device: "হাজিরা খাতা" });
    }
  });

  await logAction(user.id, "update", "attendance", null, { classLevel, section, day, marked: marks.length });
  revalidatePath("/admin/attendance");
  revalidatePath("/teacher/attendance");
  revalidatePath("/app", "layout");
  const absent = marks.filter((m) => m.status === "absent").length;
  return { ok: `${toBn(marks.length)} জনের হাজিরা সংরক্ষিত হয়েছে${absent ? ` · অনুপস্থিত ${toBn(absent)} জন` : ""}।` };
}
