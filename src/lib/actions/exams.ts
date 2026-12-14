"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";
import { parseNumber } from "@/lib/dates";
import { logAction, requireStaff } from "./guard";

export type ExamState = { ok?: string; error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const isTime = (s: string) => /^\d{2}:\d{2}$/.test(s);

function refresh() {
  for (const p of ["/admin/exams", "/admin/admit-cards", "/app/admit", "/app/result", "/"]) revalidatePath(p);
}

export async function createExam(_prev: ExamState, form: FormData): Promise<ExamState> {
  const me = await requireStaff();
  const name = str(form, "name");
  const year = parseNumber(str(form, "year"));
  const startsOn = str(form, "startsOn");
  const endsOn = str(form, "endsOn");
  if (!name) return { error: "পরীক্ষার নাম দিন।" };
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return { error: "সাল সঠিক নয়।" };
  if ((startsOn && !isDate(startsOn)) || (endsOn && !isDate(endsOn))) return { error: "তারিখ সঠিক নয়।" };
  if (startsOn && endsOn && endsOn < startsOn) return { error: "শেষের তারিখ শুরুর আগে হতে পারে না।" };
  const [row] = await db.insert(schema.exams).values({ name, year, startsOn: startsOn || null, endsOn: endsOn || null }).returning();
  await logAction(me.id, "create", "exams", row.id, { name, year });
  refresh();
  redirect(`/admin/exams?exam=${row.id}`);
}

export async function addScheduleRow(examId: string, _prev: ExamState, form: FormData): Promise<ExamState> {
  const me = await requireStaff();
  const day = str(form, "day");
  const subject = str(form, "subject");
  const classFrom = parseNumber(str(form, "classFrom"));
  const classTo = parseNumber(str(form, "classTo"));
  const startTime = str(form, "startTime");
  const endTime = str(form, "endTime");
  if (!isDate(day)) return { error: "তারিখ দিন।" };
  if (!subject) return { error: "বিষয় দিন।" };
  if (!(classFrom >= 1 && classTo <= 10 && classFrom <= classTo)) return { error: "শ্রেণি সঠিক নয়।" };
  if (!isTime(startTime) || !isTime(endTime) || endTime <= startTime) return { error: "সময় সঠিক নয়।" };
  const [row] = await db.insert(schema.examSchedule).values({ examId, day, subject, classFrom, classTo, startTime, endTime }).returning();
  // Keep the exam's dates in step with its routine.
  const all = await db.select({ day: schema.examSchedule.day }).from(schema.examSchedule).where(eq(schema.examSchedule.examId, examId));
  const days = all.map((r) => r.day).sort();
  await db.update(schema.exams).set({ startsOn: days[0], endsOn: days[days.length - 1] }).where(eq(schema.exams.id, examId));
  await logAction(me.id, "create", "exam_schedule", row.id, { subject, day });
  refresh();
  return { ok: "যোগ হয়েছে।" };
}

export async function deleteScheduleRow(examId: string, id: string) {
  const me = await requireStaff();
  await db.delete(schema.examSchedule).where(and(eq(schema.examSchedule.id, id), eq(schema.examSchedule.examId, examId)));
  await logAction(me.id, "delete", "exam_schedule", id, null);
  refresh();
}

export async function addRoom(examId: string, _prev: ExamState, form: FormData): Promise<ExamState> {
  const me = await requireStaff();
  const name = str(form, "name");
  const capacity = parseNumber(str(form, "capacity"));
  if (!name) return { error: "কক্ষের নাম দিন।" };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) return { error: "আসন সংখ্যা সঠিক নয়।" };
  const existing = await db.select({ id: schema.examRooms.id }).from(schema.examRooms).where(eq(schema.examRooms.examId, examId));
  const [row] = await db
    .insert(schema.examRooms)
    .values({ examId, name, capacity, invigilators: str(form, "invigilators") || null, sortOrder: existing.length + 1 })
    .returning();
  await logAction(me.id, "create", "exam_rooms", row.id, { name, capacity });
  refresh();
  return { ok: "কক্ষ যোগ হয়েছে।" };
}

export async function deleteRoom(examId: string, id: string) {
  const me = await requireStaff();
  await db.delete(schema.examRooms).where(and(eq(schema.examRooms.id, id), eq(schema.examRooms.examId, examId)));
  await logAction(me.id, "delete", "exam_rooms", id, null);
  refresh();
}

/** Publish / unpublish switches on an exam. */
export async function setExamFlag(examId: string, flag: "admitPublished" | "resultsPublished" | "holdAdmitOnDues", value: boolean) {
  const me = await requireRole(flag === "resultsPublished" ? ["school_admin"] : ["school_admin", "staff"]);
  await db.update(schema.exams).set({ [flag]: value }).where(eq(schema.exams.id, examId));
  await logAction(me.id, "update", "exams", examId, { [flag]: value });
  refresh();
}

