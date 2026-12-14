"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { todayISO } from "@/lib/dates";
import { logAction, requireStaff } from "./guard";

export type EventState = { ok?: string; error?: string };

export async function addEvent(_prev: EventState, form: FormData): Promise<EventState> {
  const me = await requireStaff();
  const title = String(form.get("title") ?? "").trim();
  const place = String(form.get("place") ?? "").trim() || null;
  const date = String(form.get("date") ?? "") || todayISO();
  const time = String(form.get("time") ?? "");
  if (!title) return { error: "শিরোনাম দিন।" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return { error: "তারিখ ও সময় দিন।" };
  const [row] = await db.insert(schema.events).values({ title, place, startsAt: new Date(`${date}T${time}:00+06:00`) }).returning();
  await logAction(me.id, "create", "events", row.id, { title });
  revalidatePath("/admin");
  return { ok: "যোগ হয়েছে।" };
}

export async function deleteEvent(id: string) {
  const me = await requireStaff();
  await db.delete(schema.events).where(eq(schema.events.id, id));
  await logAction(me.id, "delete", "events", id, null);
  revalidatePath("/admin");
}
