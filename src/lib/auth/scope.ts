import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import type { Role, School } from "@/db/schema";
import { requireSchool } from "@/lib/tenant";
import { requireRole, type SessionUser } from "./session";

/**
 * The signed-in user plus the school they work in. School users are always
 * bound to their own school (never the one in the URL or a cookie); super
 * admins work in the school this request resolves to.
 */
export const requireSchoolUser = cache(
  async (roles: readonly Role[], next: string): Promise<{ user: SessionUser; school: School }> => {
    const user = await requireRole(roles, next);
    if (user.role === "super_admin") return { user, school: await requireSchool() };
    if (!user.schoolId) redirect("/login?denied=1");
    const [school] = await db.select().from(schema.schools).where(eq(schema.schools.id, user.schoolId)).limit(1);
    if (!school || !school.active) redirect("/login?denied=1");
    return { user, school };
  },
);
