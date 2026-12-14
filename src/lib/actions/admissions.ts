"use server";

import { eq, like, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { getContent } from "@/lib/content";
import { parseNumber } from "@/lib/dates";
import { normalizePhone } from "@/lib/phone";
import { logAction, requireStaff } from "./guard";

export type AdmissionState = { error?: string; applicationNo?: string };

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

/** Public online admission form. */
export async function submitAdmission(_prev: AdmissionState, form: FormData): Promise<AdmissionState> {
  if (str(form, "website")) return { error: "জমা দেওয়া যায়নি।" };
  const t = await getContent();
  if (t("admission.open").trim() === "না") return { error: "এখন অনলাইনে ভর্তির আবেদন বন্ধ আছে।" };
  const studentName = str(form, "studentName");
  const classLevel = parseNumber(str(form, "classLevel"));
  const guardianPhone = normalizePhone(form.get("guardianPhone"));
  if (!studentName) return { error: "শিক্ষার্থীর নাম দিন (১ম ধাপ)।" };
  if (!Number.isInteger(classLevel) || classLevel < 1 || classLevel > 10) return { error: "শ্রেণি বেছে নিন (১ম ধাপ)।" };
  if (!guardianPhone) return { error: "অভিভাবকের সঠিক মোবাইল নম্বর দিন (২য় ধাপ)।" };
  const dob = str(form, "dateOfBirth");
  if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return { error: "জন্ম তারিখ সঠিক নয়।" };

  const data = Object.fromEntries(
    ["nameEn", "dateOfBirth", "birthRegNo", "gender", "previousSchool", "bloodGroup", "fatherName", "motherName", "occupation", "address", "bus", "trxId"]
      .map((k) => [k, str(form, k, 500)])
      .filter(([, v]) => v),
  );
  const session = t("admission.session").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/\D/g, "") || String(new Date().getFullYear() + 1);
  const prefix = `ADM-${session}-`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const [row] = await db
      .select({ max: sql<string | null>`max(${schema.admissionApplications.applicationNo})` })
      .from(schema.admissionApplications)
      .where(like(schema.admissionApplications.applicationNo, `${prefix}%`));
    const applicationNo = `${prefix}${String(row?.max ? Number(row.max.slice(prefix.length)) + 1 : 1).padStart(4, "0")}`;
    try {
      await db.insert(schema.admissionApplications).values({
        applicationNo,
        studentName,
        classLevel,
        guardianName: str(form, "fatherName") || str(form, "motherName") || null,
        guardianPhone,
        data,
      });
      revalidatePath("/admin/admissions");
      return { applicationNo };
    } catch {
      // Taken by a simultaneous application; try the next number.
    }
  }
  return { error: "এখন জমা দেওয়া যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।" };
}

export type ReviewState = { ok?: string; error?: string };

/** Accept: becomes a student (with the next student ID). Reject: just marked. */
export async function reviewAdmission(id: string, decision: "accept" | "reject", _prev: ReviewState, form: FormData): Promise<ReviewState> {
  const me = await requireStaff();
  const [app] = await db.select().from(schema.admissionApplications).where(eq(schema.admissionApplications.id, id));
  if (!app) return { error: "আবেদন পাওয়া যায়নি।" };
  if (app.status !== "new") return { error: "এই আবেদনের সিদ্ধান্ত আগেই হয়েছে।" };
  if (decision === "reject") {
    await db.update(schema.admissionApplications).set({ status: "rejected" }).where(eq(schema.admissionApplications.id, id));
    await logAction(me.id, "reject", "admission_applications", id, null);
    revalidatePath("/admin/admissions");
    return { ok: "আবেদনটি বাতিল করা হয়েছে।" };
  }
  const section = String(form.get("section") ?? "").trim() || "ক";
  const d = app.data as Record<string, string>;
  const year = new Date().getFullYear();
  const prefix = `SS-${year}-`;
  const [mx] = await db
    .select({ max: sql<string | null>`max(${schema.students.studentCode})` })
    .from(schema.students)
    .where(like(schema.students.studentCode, `${prefix}%`));
  const studentCode = `${prefix}${String(mx?.max ? Number(mx.max.slice(prefix.length)) + 1 : 1).padStart(4, "0")}`;
  const [st] = await db
    .insert(schema.students)
    .values({
      studentCode,
      name: app.studentName,
      nameEn: d.nameEn || null,
      classLevel: app.classLevel,
      section,
      gender: d.gender || null,
      dateOfBirth: d.dateOfBirth || null,
      guardianName: app.guardianName,
      guardianPhone: app.guardianPhone,
      address: d.address || null,
    })
    .returning();
  await db.update(schema.admissionApplications).set({ status: "accepted" }).where(eq(schema.admissionApplications.id, id));
  await logAction(me.id, "accept", "admission_applications", id, { studentCode });
  revalidatePath("/admin/admissions");
  revalidatePath("/admin/students");
  return { ok: `ভর্তি হয়েছে — শিক্ষার্থী আইডি ${st.studentCode}। রোল ও অভিভাবকের লগইন শিক্ষার্থীর পাতা থেকে দিন।` };
}
