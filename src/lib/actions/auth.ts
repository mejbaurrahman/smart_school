"use server";

import { sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, homeFor } from "@/lib/auth/session";
import { getSchool } from "@/lib/tenant";

export type LoginState = { error?: string };

/** Only same-site relative paths may be used as the post-login target. */
function safeNext(next: unknown): string | null {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "ইমেইল ও পাসওয়ার্ড দিন।" };

  const [user] = await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${email}`).limit(1);
  const ok = user && user.active && (await verifyPassword(password, user.passwordHash));
  if (!ok) return { error: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।" };

  // School users may only sign in on their own school's site.
  if (user.role !== "super_admin") {
    const school = await getSchool();
    if (!school || school.id !== user.schoolId) return { error: "এই অ্যাকাউন্টটি অন্য স্কুলের। আপনার স্কুলের ওয়েবসাইট থেকে লগইন করুন।" };
    if (!school.active) return { error: "এই স্কুলের অ্যাকাউন্ট এখন বন্ধ আছে।" };
  }

  await createSession(user.id);
  redirect(safeNext(form.get("next")) ?? homeFor(user.role));
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
