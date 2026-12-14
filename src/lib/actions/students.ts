"use server";

import { and, eq, like, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { normalizePhone } from "@/lib/phone";
import { parseNumber, todayISO } from "@/lib/dates";
import { logAction, requireStaff } from "./guard";

export type StudentFormState = { error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;

/** Next free code like SS-2026-0001 for the current year. */
async function nextCode(): Promise<string> {
  const prefix = `SS-${todayISO().slice(0, 4)}-`;
  const [row] = await db
    .select({ max: sql<string | null>`max(${schema.students.studentCode})` })
    .from(schema.students)
    .where(like(schema.students.studentCode, `${prefix}%`));
  const n = row?.max ? Number(row.max.slice(prefix.length)) + 1 : 1;
  return prefix + String(Number.isFinite(n) ? n : 1).padStart(4, "0");
}

/** Create (id = null) or update a student. */
export async function saveStudent(id: string | null, _prev: StudentFormState, form: FormData): Promise<StudentFormState> {
  const user = await requireStaff();

  const name = str(form, "name");
  const classLevel = parseNumber(str(form, "classLevel"));
  const rollRaw = str(form, "roll");
  const roll = rollRaw ? parseNumber(rollRaw) : null;
  const dob = str(form, "dateOfBirth");
  if (!name) return { error: "শিক্ষার্থীর নাম দিন।" };
  if (!Number.isInteger(classLevel) || classLevel < 1 || classLevel > 10) return { error: "শ্রেণি নির্বাচন করুন।" };
  if (roll !== null && (!Number.isInteger(roll) || roll < 1)) return { error: "রোল একটি ধনাত্মক সংখ্যা হতে হবে।" };
  if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return { error: "জন্ম তারিখ সঠিক নয়।" };
  const phoneRaw = str(form, "guardianPhone");
  const guardianPhone = phoneRaw ? normalizePhone(phoneRaw) : null;
  if (phoneRaw && !guardianPhone) return { error: "অভিভাবকের মোবাইল নম্বর সঠিক নয় (০১ দিয়ে শুরু, ১১ সংখ্যা)।" };

  let code = str(form, "studentCode").toUpperCase();
  if (!code) code = id ? "" : await nextCode();
  if (id && !code) return { error: "শিক্ষার্থী আইডি খালি রাখা যাবে না।" };

  const [dup] = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(id ? and(eq(schema.students.studentCode, code), ne(schema.students.id, id)) : eq(schema.students.studentCode, code));
  if (dup) return { error: `আইডি ${code} আগেই অন্য শিক্ষার্থীর আছে।` };

  const values = {
    name,
    nameEn: opt(form, "nameEn"),
    studentCode: code,
    classLevel,
    section: str(form, "section") || "ক",
    roll,
    gender: opt(form, "gender"),
    dateOfBirth: dob || null,
    guardianName: opt(form, "guardianName"),
    guardianPhone,
    address: opt(form, "address"),
    status: str(form, "status") || "active",
  };

  if (id) {
    await db.update(schema.students).set(values).where(eq(schema.students.id, id));
    await logAction(user.id, "update", "students", id, values);
  } else {
    const [row] = await db.insert(schema.students).values(values).returning({ id: schema.students.id });
    await logAction(user.id, "create", "students", row.id, values);
  }
  redirect(`/admin/students/${encodeURIComponent(code)}?saved=1`);
}
