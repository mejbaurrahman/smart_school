import "server-only";
import { and, asc, desc, eq, gte, lt } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { requireRole, type SessionUser } from "@/lib/auth/session";

export type ClassSection = { classLevel: number; section: string };
export type TeachingLoad = ClassSection & { subjects: string[] };

/** The signed-in teacher and their staff record (linked by user id). */
export const teacherContext = cache(async (next = "/teacher") => {
  const user = await requireRole(["teacher"], next);
  const [me] = await db.select().from(schema.staff).where(eq(schema.staff.userId, user.id));
  return { user, me: me ?? null };
});

/**
 * Class-sections and subjects a teacher teaches, from the routine. A teacher with no routine yet
 * (or an admin) may work with every class-section that has students.
 */
export async function teachingLoad(staffId: string | null): Promise<{ load: TeachingLoad[]; open: boolean }> {
  if (staffId) {
    const rows = await db
      .selectDistinct({ classLevel: schema.routineSlots.classLevel, section: schema.routineSlots.section, subject: schema.subjects.name })
      .from(schema.routineSlots)
      .innerJoin(schema.subjects, eq(schema.subjects.id, schema.routineSlots.subjectId))
      .where(eq(schema.routineSlots.staffId, staffId));
    if (rows.length) {
      const map = new Map<string, TeachingLoad>();
      for (const r of rows) {
        const k = `${r.classLevel}|${r.section}`;
        const cur = map.get(k) ?? { classLevel: r.classLevel, section: r.section, subjects: [] };
        cur.subjects.push(r.subject);
        map.set(k, cur);
      }
      return { load: [...map.values()].sort((a, b) => a.classLevel - b.classLevel || a.section.localeCompare(b.section, "bn")), open: false };
    }
  }
  const all = await db
    .selectDistinct({ classLevel: schema.students.classLevel, section: schema.students.section })
    .from(schema.students)
    .where(eq(schema.students.status, "active"))
    .orderBy(asc(schema.students.classLevel), asc(schema.students.section));
  return { load: all.map((s) => ({ ...s, subjects: [] })), open: true };
}

/** May this user work with this class-section (and subject, when given)? */
export async function mayTeach(user: SessionUser, cs: ClassSection, subject?: string) {
  if (user.role === "school_admin" || user.role === "staff" || user.role === "super_admin") return true;
  if (user.role !== "teacher") return false;
  const [me] = await db.select({ id: schema.staff.id }).from(schema.staff).where(eq(schema.staff.userId, user.id));
  const { load, open } = await teachingLoad(me?.id ?? null);
  const hit = load.find((l) => l.classLevel === cs.classLevel && l.section === cs.section);
  if (!hit) return false;
  return open || !subject || hit.subjects.includes(subject);
}

export function roster({ classLevel, section }: ClassSection) {
  return db
    .select({ id: schema.students.id, name: schema.students.name, roll: schema.students.roll })
    .from(schema.students)
    .where(and(eq(schema.students.status, "active"), eq(schema.students.classLevel, classLevel), eq(schema.students.section, section)))
    .orderBy(asc(schema.students.roll), asc(schema.students.name));
}

/** One staff member's attendance for a month (YYYY-MM), newest first. */
export function staffMonth(staffId: string, ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  return db
    .select()
    .from(schema.attendance)
    .where(and(eq(schema.attendance.staffId, staffId), gte(schema.attendance.day, `${ym}-01`), lt(schema.attendance.day, next)))
    .orderBy(desc(schema.attendance.day));
}

export function myHomework(staffId: string) {
  return db.select().from(schema.homework).where(eq(schema.homework.staffId, staffId)).orderBy(desc(schema.homework.createdAt)).limit(6);
}
