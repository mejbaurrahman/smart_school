"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { verifyPassword } from "@/lib/auth/password";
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

  await createSession(user.id);
  redirect(safeNext(form.get("next")) ?? homeFor(user.role));
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
