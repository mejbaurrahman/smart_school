"use server";

import { and, asc, eq, like, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { COMPLAINT_RULES, COMPLAINT_STATUS, type ComplaintStatus, type ComplaintTarget } from "@/components/complaint/rules";
import { getSessionUser } from "@/lib/auth/session";
import { todayISO } from "@/lib/dates";
import { normalizePhone } from "@/lib/phone";
import { canSee, viewerOf } from "@/lib/data/complaints";

export type ComplaintFormState = { error?: string; trackingNo?: string; who?: string };
export type TrackState = { error?: string; status?: string; submitted?: string; updates?: { status: string | null; at: string }[] };

const SUBMITTERS = ["অভিভাবক", "শিক্ষার্থী", "শিক্ষক", "অন্যান্য"];

async function nextTracking() {
  const prefix = `CMP-${todayISO().slice(0, 4)}-`;
  const [row] = await db
    .select({ max: sql<string | null>`max(${schema.complaints.trackingNo})` })
    .from(schema.complaints)
    .where(like(schema.complaints.trackingNo, `${prefix}%`));
  const n = row?.max ? Number(row.max.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

/** Public complaint form (no login needed). */
export async function submitComplaint(_prev: ComplaintFormState, form: FormData): Promise<ComplaintFormState> {
  if (String(form.get("website") ?? "")) return { error: "জমা দেওয়া যায়নি।" }; // spam trap
  const target = String(form.get("target") ?? "") as ComplaintTarget;
  if (!(target in COMPLAINT_RULES)) return { error: "অভিযোগ কার বিরুদ্ধে তা বেছে নিন।" };
  const submittedBy = String(form.get("submittedBy") ?? "");
  const subject = String(form.get("subject") ?? "").trim().slice(0, 200);
  const body = String(form.get("body") ?? "").trim().slice(0, 5000);
  if (!subject || !body) return { error: "বিষয় ও বিস্তারিত বিবরণ লিখুন।" };
  const contactRaw = String(form.get("contact") ?? "").trim();
  const contact = contactRaw ? normalizePhone(contactRaw) : null;
  if (contactRaw && !contact) return { error: "যোগাযোগের মোবাইল নম্বর সঠিক নয়।" };

  let aboutStaffId: string | null = null;
  let aboutName = String(form.get("aboutName") ?? "").trim().slice(0, 200) || null;
  if (target === "teacher") {
    const id = String(form.get("aboutStaffId") ?? "");
    const [sf] = /^[0-9a-f-]{36}$/i.test(id) ? await db.select().from(schema.staff).where(eq(schema.staff.id, id)) : [];
    if (!sf) return { error: "কোন শিক্ষকের বিরুদ্ধে তা বেছে নিন।" };
    aboutStaffId = sf.id;
    aboutName = sf.name;
  }
  if (target === "head") aboutName = "প্রধান শিক্ষক";
  if (target === "student" && !aboutName) return { error: "শিক্ষার্থীর নাম ও শ্রেণি লিখুন।" };

  for (let attempt = 0; attempt < 3; attempt++) {
    const trackingNo = await nextTracking();
    try {
      await db.insert(schema.complaints).values({
        trackingNo,
        target,
        aboutStaffId,
        aboutName,
        subject,
        body,
        submittedBy: SUBMITTERS.includes(submittedBy) ? submittedBy : "অন্যান্য",
        contact,
      });
      revalidatePath("/admin/complaints");
      return { trackingNo, who: COMPLAINT_RULES[target].who };
    } catch {
      // Two complaints at the same moment got the same number; try the next one.
    }
  }
  return { error: "এখন জমা দেওয়া যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।" };
}

/** Public status check by tracking number: status and dates only, never notes. */
export async function trackComplaint(_prev: TrackState, form: FormData): Promise<TrackState> {
  const no = String(form.get("trackingNo") ?? "")
    .trim()
    .toUpperCase()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const [c] = no ? await db.select().from(schema.complaints).where(eq(schema.complaints.trackingNo, no)) : [];
  if (!c) return { error: "এই নম্বরে কোনো অভিযোগ পাওয়া যায়নি।" };
  const events = await db
    .select({ status: schema.complaintEvents.status, at: schema.complaintEvents.createdAt })
    .from(schema.complaintEvents)
    .where(eq(schema.complaintEvents.complaintId, c.id))
    .orderBy(asc(schema.complaintEvents.createdAt));
  const label = (s: string | null) => (s && s in COMPLAINT_STATUS ? COMPLAINT_STATUS[s as ComplaintStatus].label : null);
  return {
    status: label(c.status) ?? c.status,
    submitted: c.createdAt.toISOString(),
    updates: events.filter((e) => e.status).map((e) => ({ status: label(e.status), at: e.at.toISOString() })),
  };
}

export type NoteState = { ok?: string; error?: string };

/** Add a note and/or change status. Only people allowed to see the complaint may act on it. */
export async function addComplaintNote(id: string, _prev: NoteState, form: FormData): Promise<NoteState> {
  const me = await getSessionUser();
  const viewer = me && viewerOf(me);
  if (!me || !viewer) return { error: "অনুমতি নেই।" };
  const [c] = await db.select().from(schema.complaints).where(eq(schema.complaints.id, id));
  if (!c || !(await canSee(viewer, me.id, c))) return { error: "অনুমতি নেই।" };
  const note = String(form.get("note") ?? "").trim().slice(0, 2000);
  const status = String(form.get("status") ?? "");
  const newStatus = status && status !== c.status && status in COMPLAINT_STATUS ? status : null;
  if (!note && !newStatus) return { error: "নোট লিখুন বা অবস্থা বদলান।" };
  await db.transaction(async (tx) => {
    await tx.insert(schema.complaintEvents).values({
      complaintId: id,
      note: note || `অবস্থা: ${COMPLAINT_STATUS[newStatus as ComplaintStatus].label}`,
      status: newStatus,
      userId: me.id,
    });
    if (newStatus) await tx.update(schema.complaints).set({ status: newStatus }).where(and(eq(schema.complaints.id, id)));
  });
  revalidatePath("/admin/complaints");
  return { ok: "সংরক্ষিত হয়েছে।" };
}
