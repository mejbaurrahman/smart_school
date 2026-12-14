import type { School } from "@/db/schema";

/** School fields that are safe to send to the browser. */
export type PublicSchool = Pick<
  School,
  "id" | "slug" | "name" | "nameEn" | "tagline" | "eiin" | "established" | "phone" | "email" | "address" | "area" | "logoUrl" | "brandColor" | "active"
>;

export const DEFAULT_BRAND = "#4F46E5";

/** Shown before any school has been set up. */
export const FALLBACK_SCHOOL: PublicSchool = {
  id: "",
  slug: "",
  name: "স্মার্ট স্কুল",
  nameEn: "Smart School",
  tagline: "স্কুল ম্যানেজমেন্ট প্ল্যাটফর্ম",
  eiin: null,
  established: null,
  phone: null,
  email: null,
  address: null,
  area: null,
  logoUrl: null,
  brandColor: DEFAULT_BRAND,
  active: true,
};
