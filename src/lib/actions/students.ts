"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { CodeError, insertWithCode } from "@/lib/codes";
import { normalizePhone } from "@/lib/phone";
import { parseNumber } from "@/lib/dates";
import { logAction, requireStaff } from "./guard";

export type StudentFormState = { error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;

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

  const values = {
    name,
    nameEn: opt(form, "nameEn"),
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

  // The student ID is generated once (see lib/codes.ts) and never edited.
  let code: string;
  if (id) {
    const [row] = await db.update(schema.students).set(values).where(eq(schema.students.id, id)).returning({ code: schema.students.studentCode });
    if (!row) return { error: "শিক্ষার্থী পাওয়া যায়নি।" };
    code = row.code;
    await logAction(user.id, "update", "students", id, values);
  } else {
    try {
      const made = await insertWithCode("S", async (studentCode) => {
        const [row] = await db.insert(schema.students).values({ ...values, studentCode }).returning({ id: schema.students.id });
        return row;
      });
      code = made.code;
      await logAction(user.id, "create", "students", made.row.id, { ...values, studentCode: code });
    } catch (e) {
      if (e instanceof CodeError) return { error: e.message };
      throw e;
    }
  }
  redirect(`/admin/students/${encodeURIComponent(code)}?saved=1`);
}
