"use server";

import { eq, not } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { logAction, requireStaff } from "./guard";

export type NoticeFormState = { error?: string; ok?: string; at?: number };

const CHANNELS = new Set(["website", "app"]);

export async function publishNotice(_prev: NoticeFormState, form: FormData): Promise<NoticeFormState> {
  const user = await requireStaff();
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const audience = String(form.get("audience") ?? "all");
  const category = String(form.get("category") ?? "").trim() || null;
  const channels = form.getAll("channels").map(String).filter((c) => CHANNELS.has(c));
  const when = String(form.get("scheduleAt") ?? "").trim();
  const later = form.get("mode") === "later";

  if (!title) return { error: "শিরোনাম দিন।" };
  if (channels.length === 0) return { error: "অন্তত একটি মাধ্যম বেছে নিন।" };
  if (!/^(all|guardians|teachers|dues|class:\d{1,2})$/.test(audience)) return { error: "প্রাপক সঠিক নয়।" };

  let publishedAt = new Date();
  if (later) {
    if (!when) return { error: "কখন প্রকাশ হবে, তারিখ ও সময় দিন।" };
    publishedAt = new Date(`${when}:00+06:00`);
    if (Number.isNaN(publishedAt.getTime()) || publishedAt <= new Date()) return { error: "ভবিষ্যতের একটি সময় দিন।" };
  }

  const [row] = await db
    .insert(schema.notices)
    .values({ title, body: body || null, category, audience, channels, publishedAt })
    .returning({ id: schema.notices.id });
  await logAction(user.id, "create", "notices", row.id, { title, audience, channels, publishedAt: publishedAt.toISOString() });
  revalidatePath("/admin/notices");
  return { ok: later ? "নোটিশ নির্ধারিত সময়ে প্রকাশের জন্য রাখা হয়েছে।" : "নোটিশ প্রকাশিত হয়েছে।", at: Date.now() };
}

export async function deleteNotice(id: string) {
  const user = await requireStaff();
  const [row] = await db.delete(schema.notices).where(eq(schema.notices.id, id)).returning();
  if (row) await logAction(user.id, "delete", "notices", id, { title: row.title });
  revalidatePath("/admin/notices");
}

export async function togglePin(id: string) {
  const user = await requireStaff();
  await db.update(schema.notices).set({ pinned: not(schema.notices.pinned) }).where(eq(schema.notices.id, id));
  await logAction(user.id, "update", "notices", id, { pinned: "toggled" });
  revalidatePath("/admin/notices");
}
