"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "@/lib/auth/password";
import { tooMany } from "@/lib/limits";
import { createSession, destroySession, homeFor } from "@/lib/auth/session";
import { normalizePhone } from "@/lib/phone";

export type LoginState = { error?: string };

/** Only same-site relative paths may be used as the post-login target. */
function safeNext(next: unknown): string | null {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

// Slow down password guessing: 5 wrong tries on a number locks it for 10 minutes.
const MAX_TRIES = 5;
const LOCK_MS = 10 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const phone = normalizePhone(form.get("phone"));
  const password = String(form.get("password") ?? "");
  if (!phone) return { error: "সঠিক মোবাইল নম্বর দিন (০১ দিয়ে শুরু, ১১ সংখ্যা)।" };
  if (!password) return { error: "পাসওয়ার্ড দিন।" };

  const f = failures.get(phone);
  if (f && f.count >= MAX_TRIES && f.until > Date.now()) {
    return { error: "বারবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।" };
  }

  const [user] = await db.select().from(schema.users).where(eq(schema.users.phone, phone)).limit(1);
  const ok = user && user.active && (await verifyPassword(password, user.passwordHash));
  if (!ok) {
    const count = (f && f.until > Date.now() ? f.count : 0) + 1;
    failures.set(phone, { count, until: Date.now() + LOCK_MS });
    return { error: "মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।" };
  }
  failures.delete(phone);
  if (user.pending) return { error: "আপনার রেজিস্ট্রেশন এখনো প্রধান শিক্ষকের অনুমোদনের অপেক্ষায় আছে। অনুমোদনের পর লগইন করতে পারবেন।" };

  await createSession(user.id);
  redirect(safeNext(form.get("next")) ?? homeFor(user.role));
}

export type RegisterState = { error?: string };

const codeOf = (s: string) => s.trim().toUpperCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/**
 * Guardian self-registration. The student ID and the guardian mobile saved on that
 * student must both match, so only a number the school already has on file can sign up.
 * Teacher and staff logins are still issued by the school admin.
 */
export async function register(_prev: RegisterState, form: FormData): Promise<RegisterState> {
  const code = codeOf(String(form.get("code") ?? ""));
  const phone = normalizePhone(form.get("phone"));
  const name = String(form.get("name") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const again = String(form.get("again") ?? "");

  if (!code) return { error: "শিক্ষার্থী আইডি দিন।" };
  if (!phone) return { error: "সঠিক মোবাইল নম্বর দিন (০১ দিয়ে শুরু, ১১ সংখ্যা)।" };
  if (!name) return { error: "আপনার নাম দিন।" };
  if (password.length < MIN_PASSWORD_LENGTH) return { error: `পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };
  if (password !== again) return { error: "দুইবার একই পাসওয়ার্ড লিখুন।" };
  if (tooMany(`register:${phone}`, 10) || tooMany(`register:${code}`, 10)) {
    return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const [st] = await db
    .select({ id: schema.students.id })
    .from(schema.students)
    .where(and(eq(schema.students.studentCode, code), eq(schema.students.guardianPhone, phone), eq(schema.students.status, "active")))
    .limit(1);
  if (!st) {
    return { error: "এই শিক্ষার্থী আইডির সাথে এই মোবাইল নম্বর স্কুলের রেকর্ডে নেই। নম্বর ভুল হলে স্কুল অফিসে যোগাযোগ করুন।" };
  }

  const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone)).limit(1);
  if (existing) {
    return { error: "এই মোবাইল নম্বরে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন, পাসওয়ার্ড ভুলে গেলে স্কুল অফিসে যোগাযোগ করুন।" };
  }

  let userId: string;
  try {
    const [row] = await db
      .insert(schema.users)
      .values({ phone, name, role: "guardian", passwordHash: await hashPassword(password) })
      .returning({ id: schema.users.id });
    userId = row.id;
  } catch {
    // Unique index on phone: someone registered the same number a moment ago.
    return { error: "এই মোবাইল নম্বরে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।" };
  }
  // Every child with this guardian number belongs to the same login.
  await db.update(schema.students).set({ guardianUserId: userId }).where(eq(schema.students.guardianPhone, phone));

  await createSession(userId);
  redirect(homeFor("guardian"));
}

export type StaffRegisterState = { error?: string; ok?: string };

/**
 * Teacher / staff self-registration. The staff ID and the mobile number on that staff
 * record must both match. The login is created as pending and cannot sign in until
 * the school admin approves it on the staff page, since staff IDs are easy to guess.
 */
export async function registerStaff(_prev: StaffRegisterState, form: FormData): Promise<StaffRegisterState> {
  const code = codeOf(String(form.get("code") ?? ""));
  const phone = normalizePhone(form.get("phone"));
  const password = String(form.get("password") ?? "");
  const again = String(form.get("again") ?? "");

  if (!code) return { error: "আপনার শিক্ষক/স্টাফ আইডি দিন (যেমন T3311260001)।" };
  if (!phone) return { error: "সঠিক মোবাইল নম্বর দিন (০১ দিয়ে শুরু, ১১ সংখ্যা)।" };
  if (password.length < MIN_PASSWORD_LENGTH) return { error: `পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };
  if (password !== again) return { error: "দুইবার একই পাসওয়ার্ড লিখুন।" };
  if (tooMany(`register:${phone}`, 10) || tooMany(`register-staff:${code}`, 10)) {
    return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const [sf] = await db
    .select()
    .from(schema.staff)
    .where(and(eq(schema.staff.staffCode, code), eq(schema.staff.phone, phone), eq(schema.staff.active, true)))
    .limit(1);
  if (!sf) {
    return { error: "এই আইডির সাথে এই মোবাইল নম্বর স্কুলের রেকর্ডে নেই। প্রধান শিক্ষকের সাথে যোগাযোগ করুন।" };
  }

  const taken = "এই মোবাইল নম্বরে আগেই অ্যাকাউন্ট (বা অনুমোদনের অপেক্ষায় থাকা রেজিস্ট্রেশন) আছে। লগইন করুন বা প্রধান শিক্ষকের সাথে যোগাযোগ করুন।";
  if (sf.userId) return { error: taken };
  const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone)).limit(1);
  if (existing) return { error: taken };

  let userId: string;
  try {
    const [row] = await db
      .insert(schema.users)
      .values({
        phone,
        name: sf.name,
        role: sf.kind === "teacher" ? "teacher" : "staff",
        pending: true,
        passwordHash: await hashPassword(password),
      })
      .returning({ id: schema.users.id });
    userId = row.id;
  } catch {
    return { error: taken };
  }
  await db.update(schema.staff).set({ userId }).where(eq(schema.staff.id, sf.id));

  return { ok: "রেজিস্ট্রেশন জমা হয়েছে। প্রধান শিক্ষক অনুমোদন দিলে এই মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।" };
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
