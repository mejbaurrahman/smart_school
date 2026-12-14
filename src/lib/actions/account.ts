"use server";

import { and, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { db, schema } from "@/db";
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "@/lib/auth/password";
import { requireRole } from "@/lib/auth/session";

export type PasswordState = { ok?: string; error?: string };

export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const me = await requireRole(["school_admin", "staff", "teacher", "guardian", "president"]);
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const again = String(form.get("again") ?? "");
  const [row] = await db.select().from(schema.users).where(eq(schema.users.id, me.id));
  if (!row || !(await verifyPassword(current, row.passwordHash))) return { error: "বর্তমান পাসওয়ার্ড সঠিক নয়।" };
  if (next.length < MIN_PASSWORD_LENGTH) return { error: `নতুন পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };
  if (next !== again) return { error: "দুইবার একই পাসওয়ার্ড লিখুন।" };
  await db.update(schema.users).set({ passwordHash: await hashPassword(next) }).where(eq(schema.users.id, me.id));
  // Sign out other devices; keep this one.
  const token = (await cookies()).get("ss_session")?.value ?? "";
  const mine = createHash("sha256").update(token).digest("hex");
  await db.delete(schema.sessions).where(and(eq(schema.sessions.userId, me.id), ne(schema.sessions.id, mine)));
  return { ok: "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব ডিভাইস থেকে লগআউট করা হয়েছে।" };
}
