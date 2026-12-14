/**
 * Bangladeshi mobile numbers are stored as 11 Latin digits, e.g. 01712345678.
 * Accepts Bangla digits, spaces, dashes and a +880 / 880 prefix.
 */
export function normalizePhone(input: unknown): string | null {
  const latin = String(input ?? "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  let digits = latin.replace(/\D/g, "");
  if (digits.startsWith("880")) digits = digits.slice(2);
  else if (digits.startsWith("80") && digits.length === 12) digits = digits.slice(1);
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

/** 01712345678 → 01712-345678 (for display; wrap in toBn for Bangla digits). */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  return /^\d{11}$/.test(phone) ? `${phone.slice(0, 5)}-${phone.slice(5)}` : phone;
}
