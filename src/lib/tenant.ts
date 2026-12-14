import "server-only";
import { asc, eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db, schema } from "@/db";
import type { School } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";

/** Cookie a super admin sets to preview another school's site on the same host. */
export const PREVIEW_COOKIE = "ss_school";

/**
 * Work out which school this request is for:
 * 1. a signed-in super admin's preview choice (cookie),
 * 2. the school whose custom `domain` matches the host,
 * 3. `<slug>.<ROOT_DOMAIN>` subdomains,
 * 4. DEFAULT_SCHOOL (slug), else the oldest active school.
 */
export const getSchool = cache(async (): Promise<School | null> => {
  const preview = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (preview && (await getSessionUser())?.role === "super_admin") {
    const s = await bySlug(preview);
    if (s) return s;
  }

  const host = ((await headers()).get("host") ?? "").split(":")[0].toLowerCase();
  if (host) {
    const [byDomain] = await db.select().from(schema.schools).where(eq(schema.schools.domain, host)).limit(1);
    if (byDomain) return byDomain;
    const root = process.env.ROOT_DOMAIN?.toLowerCase();
    if (root && host.endsWith(`.${root}`)) {
      const s = await bySlug(host.slice(0, -root.length - 1));
      if (s) return s;
    }
  }

  if (process.env.DEFAULT_SCHOOL) {
    const s = await bySlug(process.env.DEFAULT_SCHOOL);
    if (s) return s;
  }
  const [first] = await db
    .select()
    .from(schema.schools)
    .where(eq(schema.schools.active, true))
    .orderBy(asc(schema.schools.createdAt))
    .limit(1);
  return first ?? null;
});

async function bySlug(slug: string) {
  const [s] = await db.select().from(schema.schools).where(eq(schema.schools.slug, slug)).limit(1);
  return s ?? null;
}

/** The school for this request; throws when none is set up (shown by the error page). */
export async function requireSchool(): Promise<School> {
  const s = await getSchool();
  if (!s) throw new Error("NO_SCHOOL");
  return s;
}

export type { PublicSchool } from "./tenant-types";
import type { PublicSchool } from "./tenant-types";

export function toPublic(s: School): PublicSchool {
  const { id, slug, name, nameEn, tagline, eiin, established, phone, email, address, area, logoUrl, brandColor, active } = s;
  return { id, slug, name, nameEn, tagline, eiin, established, phone, email, address, area, logoUrl, brandColor, active };
}
