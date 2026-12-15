import "server-only";
import { and, eq, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { CLASS_LABELS } from "@/components/home/data";
import { isLate } from "@/lib/academic";
import { nowTime, todayISO } from "@/lib/dates";

export type ScanResult =
  | { ok: false; reason: "unknown" | "empty" }
  | {
      ok: true;
      kind: "student" | "staff";
      name: string;
      sub: string;
      event: "in" | "out" | "repeat";
      status: "present" | "late" | "absent" | "leave";
      time: string;
    };

/** Scans closer than this to the entry are treated as a repeat, not an exit. */
const MIN_STAY_MIN = 30;
const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const normCode = (s: string) => s.trim().toUpperCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/**
 * One scan at the gate (fingerprint device, QR/ID card reader or the kiosk keypad), by student ID
 * (S…) or staff code (T…), see lib/codes.ts. First scan of the day records entry (late after LATE_AFTER); a later
 * scan records exit.
 */
export async function recordScan(rawCode: string, device: string): Promise<ScanResult> {
  const code = normCode(rawCode);
  if (!code) return { ok: false, reason: "empty" };
  const day = todayISO();
  const time = nowTime();

  const [st] = await db.select().from(schema.students).where(and(eq(schema.students.studentCode, code), eq(schema.students.status, "active")));
  const [sf] = st ? [] : await db.select().from(schema.staff).where(and(eq(schema.staff.staffCode, code), eq(schema.staff.active, true)));
  if (!st && !sf) return { ok: false, reason: "unknown" };

  const who = st
    ? { kind: "student" as const, name: st.name, sub: `শিক্ষার্থী · ${CLASS_LABELS[st.classLevel - 1]} (${st.section})${st.roll != null ? ` · রোল ${st.roll}` : ""}`, where: eq(schema.attendance.studentId, st.id) }
    : { kind: "staff" as const, name: sf!.name, sub: [sf!.designation, sf!.subject].filter(Boolean).join(" · "), where: eq(schema.attendance.staffId, sf!.id) };

  const [prev] = await db.select().from(schema.attendance).where(and(who.where, eq(schema.attendance.day, day)));
  const base = { ok: true as const, kind: who.kind, name: who.name, sub: who.sub, time };

  if (!prev) {
    const status = isLate(time) ? "late" : "present";
    await db
      .insert(schema.attendance)
      .values({ studentId: st?.id ?? null, staffId: sf?.id ?? null, day, status, inTime: time, device })
      .onConflictDoNothing();
    return { ...base, event: "in", status };
  }
  if (!prev.inTime) {
    // Marked in the roll book before the scan: keep the teacher's status, add the time.
    const status = prev.status === "absent" ? (isLate(time) ? "late" : "present") : prev.status;
    await db.update(schema.attendance).set({ inTime: time, status, device }).where(eq(schema.attendance.id, prev.id));
    return { ...base, event: "in", status };
  }
  if (mins(time) - mins(prev.inTime) < MIN_STAY_MIN) return { ...base, event: "repeat", status: prev.status, time: prev.outTime ?? prev.inTime };
  await db.update(schema.attendance).set({ outTime: time }).where(eq(schema.attendance.id, prev.id));
  return { ...base, event: "out", status: prev.status };
}

/** How many people have entered through the gate today. */
export async function gateCountToday() {
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(schema.attendance)
    .where(and(eq(schema.attendance.day, todayISO()), isNotNull(schema.attendance.inTime)));
  return n;
}
