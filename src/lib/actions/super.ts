"use server";

import { eq } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { revalidatePath } from "next/cache";
import { normalizeEiin } from "@/lib/eiin";
import { normalizePhone } from "@/lib/phone";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { requireSuperAdmin } from "@/lib/auth/session";
import { fieldsOf, fromInput, isTableKey, TABLES, type TableKey } from "@/lib/super/tables";
import { CONTENT_DEFAULTS } from "@/lib/content-defaults";

export type FormState = { error?: string };

const idCol = (key: TableKey) => (TABLES[key].table as unknown as { id: PgColumn }).id;

function audit(userId: string, action: string, table: string, rowId: string | null, changes: unknown) {
  return db.insert(schema.auditLog).values({ userId, action, tableName: table, rowId, changes: changes as object });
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

  if (table === "school_profile" && values.eiin !== undefined) {
    // New student and staff IDs are built from the EIIN (see lib/codes.ts).
    const eiin = normalizeEiin(values.eiin);
    if (eiin === "invalid") return { error: "EIIN শুধু সংখ্যা হবে, ৪ থেকে ৮ অঙ্কের (যেমন 123456)। জানা না থাকলে খালি রাখুন।" };
    values.eiin = eiin;
  }

  if (table === "users") {
    if (values.phone !== undefined && values.phone !== null) {
      const phone = normalizePhone(values.phone);
      if (!phone) return { error: "সঠিক মোবাইল নম্বর দিন — এটাই লগইন আইডি।" };
      values.phone = phone;
    } else if (!id) {
      return { error: "মোবাইল নম্বর দিন — এটাই লগইন আইডি।" };
    }
    const pw = String(form.get("__password") ?? "");
    if (pw) {
      if (pw.length < MIN_PASSWORD_LENGTH) return { error: `পাসওয়ার্ড অন্তত ${MIN_PASSWORD_LENGTH} অক্ষরের হতে হবে।` };
      values.passwordHash = await hashPassword(pw);
    } else if (!id) {
      return { error: "নতুন ব্যবহারকারীর পাসওয়ার্ড দিন।" };
    }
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
      await audit(me.id, "update", table, id, maskSecrets(changed));
    } else {
      const [row] = await db.insert(t).values(values).returning();
      rowId = String((row as Record<string, unknown>).id);
      await audit(me.id, "create", table, rowId, maskSecrets(values));
    }
  } catch (e) {
    return { error: dbError(e) };
  }
  redirect(`/super/data/${table}/${rowId}?saved=1`);
}

export async function deleteRow(table: string, id: string) {
  const me = await requireSuperAdmin();
  if (!isTableKey(table) || "readOnly" in TABLES[table]) return;
  if (table === "users" && id === me.id) return;
  const t = TABLES[table].table as PgTable;
  const [before] = await db.select().from(t).where(eq(idCol(table), id));
  if (!before) redirect(`/super/data/${table}`);
  await db.delete(t).where(eq(idCol(table), id));
  await audit(me.id, "delete", table, id, maskSecrets(before as Record<string, unknown>));
  redirect(`/super/data/${table}?deleted=1`);
}

/** Save one website text (site_content). An empty value restores the default. */
export async function saveContent(key: string, _prev: FormState, form: FormData): Promise<FormState & { saved?: boolean }> {
  const me = await requireSuperAdmin();
  if (!Object.hasOwn(CONTENT_DEFAULTS, key)) return { error: "অজানা কী।" };
  const value = String(form.get("value") ?? "").replace(/\r\n/g, "\n");
  const description = CONTENT_DEFAULTS[key as keyof typeof CONTENT_DEFAULTS].description;
  if (value.trim() === "") {
    await db.delete(schema.siteContent).where(eq(schema.siteContent.key, key));
  } else {
    await db
      .insert(schema.siteContent)
      .values({ key, value, description })
      .onConflictDoUpdate({ target: schema.siteContent.key, set: { value, updatedAt: new Date() } });
  }
  await audit(me.id, "update", "site_content", key, { value });
  revalidatePath("/super/content");
  return { saved: true };
}

function dbError(e: unknown): string {
  const msg = String((e as { cause?: { message?: string } }).cause?.message ?? (e as Error).message ?? e);
  if (/unique|duplicate/i.test(msg)) return "একই মান আগে থেকেই আছে (ইউনিক হতে হবে)।";
  if (/foreign key/i.test(msg)) return "সংযুক্ত আইডি পাওয়া যায়নি বা অন্য ডেটা এর উপর নির্ভর করে।";
  return `ডেটাবেস ত্রুটি: ${msg}`;
}
