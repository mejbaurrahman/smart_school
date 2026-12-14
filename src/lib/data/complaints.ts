import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { COMPLAINT_ACCESS, type ComplaintTarget, type ViewerRole } from "@/components/complaint/rules";
import type { SessionUser } from "@/lib/auth/session";

/** How a signed-in user takes part in complaints: "all" for the super admin, null for no access. */
export function viewerOf(u: Pick<SessionUser, "role" | "permissions">): ViewerRole | "all" | null {
  if (u.role === "super_admin") return "all";
  if (u.role === "president") return "president";
  if (u.role === "school_admin") return "head";
  if ((u.role === "teacher" || u.role === "staff") && u.permissions.includes("complaints")) return "cmt";
  return null;
}

type C = typeof schema.complaints.$inferSelect;

/** Access rules plus: nobody ever sees a complaint about themselves. */
export async function canSee(viewer: ViewerRole | "all", userId: string, c: C) {
  if (c.aboutStaffId) {
    const [sf] = await db.select({ userId: schema.staff.userId }).from(schema.staff).where(eq(schema.staff.id, c.aboutStaffId));
    if (sf?.userId === userId) return false;
  }
  return viewer === "all" || COMPLAINT_ACCESS[c.target as ComplaintTarget]?.includes(viewer);
}

export async function inbox(viewer: ViewerRole | "all", userId: string) {
  const all = await db.select().from(schema.complaints).orderBy(desc(schema.complaints.createdAt));
  const visible: C[] = [];
  for (const c of all) if (await canSee(viewer, userId, c)) visible.push(c);
  return visible;
}

export function complaintLog(id: string) {
  return db
    .select({ id: schema.complaintEvents.id, note: schema.complaintEvents.note, status: schema.complaintEvents.status, at: schema.complaintEvents.createdAt, by: schema.users.name })
    .from(schema.complaintEvents)
    .leftJoin(schema.users, eq(schema.users.id, schema.complaintEvents.userId))
    .where(eq(schema.complaintEvents.complaintId, id))
    .orderBy(asc(schema.complaintEvents.createdAt));
}
