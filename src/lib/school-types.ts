import type { School } from "@/db/schema";

/** School fields that are safe to send to the browser. */
export type PublicSchool = Pick<
  School,
  "name" | "nameEn" | "tagline" | "eiin" | "established" | "phone" | "email" | "address" | "area" | "logoUrl" | "brandColor"
>;

export const DEFAULT_BRAND = "#4F46E5";

/** Shown until the school profile has been filled in. */
export const FALLBACK_SCHOOL: PublicSchool = {
  name: "স্মার্ট স্কুল",
  nameEn: "Smart School",
  tagline: "১ম – ১০ম শ্রেণি",
  eiin: null,
  established: null,
  phone: null,
  email: null,
  address: null,
  area: null,
  logoUrl: null,
  brandColor: DEFAULT_BRAND,
};
