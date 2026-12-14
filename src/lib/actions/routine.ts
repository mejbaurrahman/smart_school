"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { PERIODS, ROUTINE_DAYS } from "@/lib/academic";
import { logAction, requireStaff } from "./guard";

const UUID = /^[0-9a-f-]{36}$/i;

/** Put a subject (and teacher) in one routine cell, or clear it with subjectId = null. */
export async function setSlot(classLevel: number, section: string, day: number, period: number, subjectId: string | null, staffId: string | null) {
  const me = await requireStaff();
  if (!(classLevel >= 1 && classLevel <= 10) || !(day >= 0 && day < ROUTINE_DAYS.length) || !(period >= 0 && period < PERIODS.length)) {
    return { error: "ভুল ঘর।" };
  }
  const where = and(
    eq(schema.routineSlots.classLevel, classLevel),
    eq(schema.routineSlots.section, section),
    eq(schema.routineSlots.day, day),
    eq(schema.routineSlots.period, period),
  );
  if (!subjectId) {
    await db.delete(schema.routineSlots).where(where);
  } else {
    if (!UUID.test(subjectId) || (staffId && !UUID.test(staffId))) return { error: "ভুল তথ্য।" };
    const [existing] = await db.select().from(schema.routineSlots).where(where);
    if (existing) await db.update(schema.routineSlots).set({ subjectId, staffId }).where(eq(schema.routineSlots.id, existing.id));
    else await db.insert(schema.routineSlots).values({ classLevel, section, day, period, subjectId, staffId });
  }
  await logAction(me.id, "update", "routine_slots", null, { classLevel, section, day, period, subjectId, staffId });
  revalidatePath("/admin/routine");
  revalidatePath("/app");
  revalidatePath("/teacher");
  return { ok: true };
}
