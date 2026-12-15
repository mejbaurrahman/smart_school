/**
 * EIIN (the school's government institution number) as stored: Latin digits only.
 * Accepts Bangla digits and spaces. Returns null when empty, or "invalid" when it is
 * not a 4–8 digit number. Used by the super admin's editor and by lib/codes.ts.
 */
export function normalizeEiin(input: unknown): string | null | "invalid" {
  const s = String(input ?? "")
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
    .replace(/\s+/g, "");
  if (!s) return null;
  return /^\d{4,8}$/.test(s) ? s : "invalid";
}
