"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";
import { CodeError, insertWithCode } from "@/lib/codes";
import { parseNumber } from "@/lib/dates";
import { normalizePhone } from "@/lib/phone";
import { logAction } from "./guard";

export type StaffFormState = { error?: string };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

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
  // The staff ID is generated (see lib/codes.ts), never typed in.
  const values = {
    name,
    designation,
    subject: str(form, "subject") || null,
    department: str(form, "department") || null,
    qualification: str(form, "qualification") || null,
    kind: str(form, "kind") === "staff" ? "staff" : "teacher",
    phone,
    email: str(form, "email") || null,
    sortOrder,
    active: id ? form.get("active") === "on" : true,
  };
  let rowId = id;
  if (id) {
    await db.update(schema.staff).set(values).where(eq(schema.staff.id, id));
    // Someone who leaves can no longer sign in.
    const [row] = await db.select().from(schema.staff).where(eq(schema.staff.id, id));
    if (!row) return { error: "পাওয়া যায়নি।" };
    // Records added before IDs were generated get one the next time they are saved.
    if (!row.staffCode) {
      try {
        await insertWithCode("T", (staffCode) => db.update(schema.staff).set({ staffCode }).where(eq(schema.staff.id, id)));
      } catch (e) {
        if (e instanceof CodeError) return { error: e.message };
        throw e;
      }
    }
    if (row.userId) {
      const [u] = await db.select().from(schema.users).where(eq(schema.users.id, row.userId));
      if (u && u.role !== "super_admin" && u.role !== "school_admin") {
        await db.update(schema.users).set({ active: values.active, name }).where(eq(schema.users.id, row.userId));
      }
    }
    await logAction(me.id, "update", "staff", id, values);
  } else {
    try {
      const made = await insertWithCode("T", async (staffCode) => {
        const [row] = await db.insert(schema.staff).values({ ...values, staffCode }).returning({ id: schema.staff.id });
        return row;
      });
      rowId = made.row.id;
      await logAction(me.id, "create", "staff", rowId, { ...values, staffCode: made.code });
    } catch (e) {
      if (e instanceof CodeError) return { error: e.message };
      throw e;
    }
  }
  revalidatePath("/admin/staff");
  revalidatePath("/committee");
  redirect(`/admin/staff/${rowId}?saved=1`);
}
