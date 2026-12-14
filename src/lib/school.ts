import "server-only";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import { FALLBACK_SCHOOL, type PublicSchool } from "./school-types";

export type { PublicSchool } from "./school-types";

/** This installation's school profile (the single row in `school_profile`). */
export const getSchool = cache(async (): Promise<PublicSchool> => {
  const [row] = await db.select().from(schema.schoolProfile).orderBy(asc(schema.schoolProfile.createdAt)).limit(1);
  if (!row) return FALLBACK_SCHOOL;
  const { name, nameEn, tagline, eiin, established, phone, email, address, area, logoUrl, brandColor } = row;
  return { name, nameEn, tagline, eiin, established, phone, email, address, area, logoUrl, brandColor };
});
