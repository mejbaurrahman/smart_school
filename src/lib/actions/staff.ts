"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";
import { parseNumber } from "@/lib/dates";
import { normalizePhone } from "@/lib/phone";
import { logAction } from "./guard";

export type StaffFormState = { error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function nextStaffCode() {
  const [row] = await db
    .select({ max: sql<string | null>`max(${schema.staff.staffCode})` })
    .from(schema.staff)
    .where(sql`${schema.staff.staffCode} ~ '^T-[0-9]+$'`);
  const n = row?.max ? Number(row.max.slice(2)) + 1 : 1;
  return `T-${String(n).padStart(3, "0")}`;
}

export async function saveStaff(id: string | null, _prev: StaffFormState, form: FormData): Promise<StaffFormState> {
  const me = await requireRole(["school_admin"]);
  const name = str(form, "name");
  const designation = str(form, "designation");
  if (!name) return { error: "নাম দিন।" };
  if (!designation) return { error: "পদবি দিন।" };
  const phoneRaw = str(form, "phone");
  const phone = phoneRaw ? normalizePhone(phoneRaw) : null;
  if (phoneRaw && !phone) return { error: "মোবাইল নম্বর সঠিক নয় (০১ দিয়ে শুরু, ১১ সংখ্যা)।" };
  const sort = str(form, "sortOrder");
  const sortOrder = sort ? parseNumber(sort) : 0;
  if (!Number.isInteger(sortOrder)) return { error: "ক্রম একটি সংখ্যা হতে হবে।" };
  let staffCode = str(form, "staffCode").toUpperCase() || null;
  if (!staffCode && !id) staffCode = await nextStaffCode();
  if (staffCode) {
    const [dup] = await db
      .select({ id: schema.staff.id })
      .from(schema.staff)
      .where(id ? and(eq(schema.staff.staffCode, staffCode), ne(schema.staff.id, id)) : eq(schema.staff.staffCode, staffCode));
    if (dup) return { error: `আইডি ${staffCode} আগেই অন্য কারো আছে।` };
  }

  const values = {
    name,
    designation,
    subject: str(form, "subject") || null,
    department: str(form, "department") || null,
    qualification: str(form, "qualification") || null,
    kind: str(form, "kind") === "staff" ? "staff" : "teacher",
    phone,
    email: str(form, "email") || null,
    staffCode,
    sortOrder,
    active: id ? form.get("active") === "on" : true,
  };
  let rowId = id;
  if (id) {
    await db.update(schema.staff).set(values).where(eq(schema.staff.id, id));
    // Someone who leaves can no longer sign in.
    const [row] = await db.select().from(schema.staff).where(eq(schema.staff.id, id));
    if (row?.userId) {
      const [u] = await db.select().from(schema.users).where(eq(schema.users.id, row.userId));
      if (u && u.role !== "super_admin" && u.role !== "school_admin") {
        await db.update(schema.users).set({ active: values.active, name }).where(eq(schema.users.id, row.userId));
      }
    }
    await logAction(me.id, "update", "staff", id, values);
  } else {
    const [row] = await db.insert(schema.staff).values(values).returning();
    rowId = row.id;
    await logAction(me.id, "create", "staff", row.id, values);
  }
  revalidatePath("/admin/staff");
  revalidatePath("/committee");
  redirect(`/admin/staff/${rowId}?saved=1`);
}
