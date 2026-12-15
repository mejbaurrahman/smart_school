"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import type { Role } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { requireRole } from "@/lib/auth/session";
import { formatPhone } from "@/lib/phone";
import { logAction } from "./guard";

export type LoginIssueState = { error?: string; phone?: string; password?: string; created?: boolean };

/** 8 characters, no look-alikes (0/O, 1/l), easy to read out over the phone. */
function newPassword() {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 8 }, () => a[randomInt(a.length)]).join("");
}

/** Create the login for `phone`, or reset its password if it exists with the same role. */
async function issue(phone: string, name: string, role: Role, byUser: string): Promise<LoginIssueState & { userId?: string }> {
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.phone, phone));
  if (existing) {
    if (existing.role !== role) {
      return { error: `${formatPhone(phone)} নম্বরটি আগেই অন্য ধরনের অ্যাকাউন্টে (${existing.role}) ব্যবহার হচ্ছে। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।` };
    }
    await db.update(schema.users).set({ passwordHash, active: true, pending: false }).where(eq(schema.users.id, existing.id));
    await db.delete(schema.sessions).where(eq(schema.sessions.userId, existing.id));
    await logAction(byUser, "reset_password", "users", existing.id, { phone });
    return { phone, password, created: false, userId: existing.id };
  }
  const [row] = await db.insert(schema.users).values({ phone, name, role, passwordHash }).returning();
  await logAction(byUser, "create", "users", row.id, { phone, role });
  return { phone, password, created: true, userId: row.id };
}

/** Guardian app login, using the guardian mobile number saved on the student. */
export async function issueGuardianLogin(studentId: string, _prev: LoginIssueState): Promise<LoginIssueState> {
  const me = await requireRole(["school_admin", "staff"]);
  const [st] = await db.select().from(schema.students).where(eq(schema.students.id, studentId));
  if (!st) return { error: "শিক্ষার্থী পাওয়া যায়নি।" };
  if (!st.guardianPhone) return { error: "আগে অভিভাবকের মোবাইল নম্বর যোগ করুন।" };
  const r = await issue(st.guardianPhone, st.guardianName || "অভিভাবক", "guardian", me.id);
  if (r.userId) {
    // Every child with this guardian number belongs to the same login.
    await db.update(schema.students).set({ guardianUserId: r.userId }).where(eq(schema.students.guardianPhone, st.guardianPhone));
  }
  revalidatePath(`/admin/students/${st.studentCode}`);
  return { error: r.error, phone: r.phone, password: r.password, created: r.created };
}

/** Teacher-app (or office staff) login, using the mobile number saved on the staff record. */
export async function issueStaffLogin(staffId: string, _prev: LoginIssueState): Promise<LoginIssueState> {
  const me = await requireRole(["school_admin"]);
  const [sf] = await db.select().from(schema.staff).where(eq(schema.staff.id, staffId));
  if (!sf) return { error: "পাওয়া যায়নি।" };
  if (!sf.phone) return { error: "আগে মোবাইল নম্বর যোগ করুন।" };
  // Keep the head teacher's admin login; everyone else gets the teacher or staff app.
  const [linked] = sf.userId ? await db.select().from(schema.users).where(eq(schema.users.id, sf.userId)) : [];
  const role: Role = linked?.phone === sf.phone ? linked.role : sf.kind === "teacher" ? "teacher" : "staff";
  if (role === "super_admin") return { error: "সুপার অ্যাডমিনের পাসওয়ার্ড এখান থেকে বদলানো যায় না।" };
  const r = await issue(sf.phone, sf.name, role, me.id);
  if (r.userId) await db.update(schema.staff).set({ userId: r.userId }).where(eq(schema.staff.id, sf.id));
  revalidatePath("/admin/staff");
  return { error: r.error, phone: r.phone, password: r.password, created: r.created };
}

export type ApprovalState = { error?: string; ok?: string };

/** The pending self-registered login linked to this staff record, if any. */
async function pendingLoginOf(staffId: string) {
  const [row] = await db
    .select({ staff: schema.staff, user: schema.users })
    .from(schema.staff)
    .innerJoin(schema.users, eq(schema.users.id, schema.staff.userId))
    .where(eq(schema.staff.id, staffId));
  return row?.user.pending ? row : null;
}

/** Approve a teacher's self-registration: they can sign in with the password they chose. */
export async function approveStaffLogin(staffId: string, _prev: ApprovalState): Promise<ApprovalState> {
  const me = await requireRole(["school_admin"]);
  const row = await pendingLoginOf(staffId);
  if (!row) return { error: "অনুমোদনের অপেক্ষায় কোনো রেজিস্ট্রেশন নেই।" };
  await db.update(schema.users).set({ pending: false, active: true }).where(eq(schema.users.id, row.user.id));
  await logAction(me.id, "approve_signup", "users", row.user.id, { phone: row.user.phone, staffId });
  revalidatePath("/admin/staff");
  revalidatePath(`/admin/staff/${staffId}`);
  return { ok: "অনুমোদন দেওয়া হয়েছে। এখন নিজের পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।" };
}

/** Reject a teacher's self-registration: the pending login is deleted. */
export async function rejectStaffLogin(staffId: string, _prev: ApprovalState): Promise<ApprovalState> {
  const me = await requireRole(["school_admin"]);
  const row = await pendingLoginOf(staffId);
  if (!row) return { error: "অনুমোদনের অপেক্ষায় কোনো রেজিস্ট্রেশন নেই।" };
  await db.delete(schema.users).where(eq(schema.users.id, row.user.id));
  await logAction(me.id, "reject_signup", "users", row.user.id, { phone: row.user.phone, staffId });
  revalidatePath("/admin/staff");
  revalidatePath(`/admin/staff/${staffId}`);
  return { ok: "রেজিস্ট্রেশন বাতিল করা হয়েছে।" };
}
