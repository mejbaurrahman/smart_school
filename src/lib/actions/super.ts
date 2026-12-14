"use server";

import { eq, sql } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { requireSuperAdmin } from "@/lib/auth/session";
import { fieldsOf, fromInput, isTableKey, TABLES, type TableKey } from "@/lib/super/tables";
import { PREVIEW_COOKIE } from "@/lib/tenant";

export type FormState = { error?: string };

const idCol = (key: TableKey) => (TABLES[key].table as unknown as { id: PgColumn }).id;

function audit(userId: string, action: string, table: string, rowId: string | null, changes: unknown, schoolId?: unknown) {
  return db.insert(schema.auditLog).values({
    userId,
    action,
    tableName: table,
    rowId,
    changes: changes as object,
    schoolId: typeof schoolId === "string" ? schoolId : null,
  });
}

function maskSecrets(obj: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, k === "passwordHash" ? "••••" : v instanceof Date ? v.toISOString() : v]));
}

/** Create (id = null) or update one row of any table from the generic editor form. */
export async function saveRow(table: string, id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireSuperAdmin();
  if (!isTableKey(table) || "readOnly" in TABLES[table]) return { error: "এই টেবিল সম্পাদনা করা যায় না।" };
  const t = TABLES[table].table as PgTable;

  const values: Record<string, unknown> = {};
  try {
    for (const f of fieldsOf(table)) {
      if (f.primary || f.key === "passwordHash" || f.key === "createdAt") continue;
      const v = fromInput(f, form.get(`f.${f.key}`) as string | null);
      if (v !== undefined) values[f.key] = v;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  if (table === "users") {
    const pw = String(form.get("__password") ?? "");
    if (pw) {
      if (pw.length < MIN_PASSWORD_LENGTH) return { error: `পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };
      values.passwordHash = await hashPassword(pw);
    } else if (!id) {
      return { error: "নতুন ব্যবহারকারীর পাসওয়ার্ড দিন।" };
    }
    if (values.role !== "super_admin" && !values.schoolId) return { error: "সুপার অ্যাডমিন ছাড়া সবার স্কুল নির্বাচন করতে হবে।" };
    if (id === me.id && (values.role !== "super_admin" || values.active === false))
      return { error: "নিজের সুপার অ্যাডমিন ক্ষমতা বা অ্যাকাউন্ট বন্ধ করা যাবে না।" };
  }

  let rowId = id;
  try {
    if (id) {
      const [before] = await db.select().from(t).where(eq(idCol(table), id));
      if (!before) return { error: "সারিটি পাওয়া যায়নি।" };
      await db.update(t).set(values).where(eq(idCol(table), id));
      const changed = Object.fromEntries(
        Object.entries(values).filter(([k, v]) => JSON.stringify((before as Record<string, unknown>)[k]) !== JSON.stringify(v)),
      );
      await audit(me.id, "update", table, id, maskSecrets(changed), values.schoolId ?? (before as Record<string, unknown>).schoolId);
    } else {
      const [row] = await db.insert(t).values(values).returning();
      rowId = String((row as Record<string, unknown>).id);
      await audit(me.id, "create", table, rowId, maskSecrets(values), values.schoolId ?? (table === "schools" ? rowId : null));
    }
  } catch (e) {
    return { error: dbError(e) };
  }
  redirect(`/super/data/${table}/${rowId}?saved=1`);
}

export async function deleteRow(table: string, id: string) {
  const me = await requireSuperAdmin();
  if (!isTableKey(table)) return;
  if (table === "users" && id === me.id) return;
  const t = TABLES[table].table as PgTable;
  const [before] = await db.select().from(t).where(eq(idCol(table), id));
  if (!before) redirect(`/super/data/${table}`);
  await db.delete(t).where(eq(idCol(table), id));
  await audit(me.id, "delete", table, id, maskSecrets(before as Record<string, unknown>), (before as Record<string, unknown>).schoolId);
  redirect(`/super/data/${table}?deleted=1`);
}

/** New school plus its first school admin, in one step. */
export async function createSchool(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireSuperAdmin();
  const name = String(form.get("name") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  const adminEmail = String(form.get("adminEmail") ?? "").trim().toLowerCase();
  const adminName = String(form.get("adminName") ?? "").trim() || "প্রধান শিক্ষক";
  const password = String(form.get("adminPassword") ?? "");
  if (!name) return { error: "স্কুলের নাম দিন।" };
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug)) return { error: "স্লাগ শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও - দিয়ে (২–৪১ অক্ষর)।" };
  if (!adminEmail.includes("@")) return { error: "অ্যাডমিনের সঠিক ইমেইল দিন।" };
  if (password.length < MIN_PASSWORD_LENGTH) return { error: `পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };

  let schoolId: string;
  try {
    schoolId = await db.transaction(async (tx) => {
      const [taken] = await tx.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${adminEmail}`);
      if (taken) throw new Error("EMAIL_TAKEN");
      const [school] = await tx.insert(schema.schools).values({ name, slug }).returning();
      await tx.insert(schema.users).values({
        schoolId: school.id,
        email: adminEmail,
        name: adminName,
        role: "school_admin",
        passwordHash: await hashPassword(password),
      });
      return school.id;
    });
  } catch (e) {
    if ((e as Error).message === "EMAIL_TAKEN") return { error: "এই ইমেইলে আগেই অ্যাকাউন্ট আছে।" };
    return { error: dbError(e) };
  }
  await audit(me.id, "create", "schools", schoolId, { name, slug, adminEmail }, schoolId);
  redirect(`/super/data/schools/${schoolId}?saved=1`);
}

/** Show the website or admin panel of a given school on this host (super admin only). */
export async function previewSchool(slug: string, target: "/" | "/admin") {
  await requireSuperAdmin();
  (await cookies()).set(PREVIEW_COOKIE, slug, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
  redirect(target);
}

export async function clearPreview() {
  await requireSuperAdmin();
  (await cookies()).delete(PREVIEW_COOKIE);
  redirect("/super");
}

function dbError(e: unknown): string {
  const msg = String((e as { cause?: { message?: string } }).cause?.message ?? (e as Error).message ?? e);
  if (/unique|duplicate/i.test(msg)) return "একই মান আগে থেকেই আছে (ইউনিক হতে হবে)।";
  if (/foreign key/i.test(msg)) return "সংযুক্ত আইডি পাওয়া যায়নি বা অন্য ডেটা এর উপর নির্ভর করে।";
  return `ডেটাবেস ত্রুটি: ${msg}`;
}
