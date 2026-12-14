import { toBn } from "./bn";

export const TZ = "Asia/Dhaka";
export const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export const BN_WEEKDAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];

/** Today's date in Bangladesh as YYYY-MM-DD. */
export function todayISO(now = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: TZ });
}

/** Current time in Bangladesh as HH:MM (24h). */
export function nowTime(now = new Date()): string {
  return now.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
}

/** "১৩ ডিসেম্বর ২০২৬" from a Date or YYYY-MM-DD. */
export function bnDate(d: Date | string, withYear = true): string {
  const iso = typeof d === "string" ? d.slice(0, 10) : todayISO(d);
  const [y, m, day] = iso.split("-").map(Number);
  return `${toBn(day)} ${BN_MONTHS[m - 1]}${withYear ? ` ${toBn(y)}` : ""}`;
}

/** "রবিবার, ১৩ ডিসেম্বর ২০২৬" */
export function bnLongDate(iso: string): string {
  const wd = new Date(`${iso}T12:00:00Z`).getUTCDay();
  return `${BN_WEEKDAYS[wd]}, ${bnDate(iso)}`;
}

/** First day of the current month in Bangladesh, as a Date at local midnight. */
export function monthStart(now = new Date()): Date {
  const [y, m] = todayISO(now).split("-");
  return new Date(`${y}-${m}-01T00:00:00+06:00`);
}

/** Parse Bangla or ASCII digits into a number (NaN when not a number). */
export function parseNumber(s: string): number {
  const ascii = s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[,\s৳]/g, "");
  return ascii === "" ? NaN : Number(ascii);
}

/** Weekday in Bangladesh today, 0 = Sunday (like Date.getDay). */
export function todayWeekday(now = new Date()): number {
  return new Date(`${todayISO(now)}T12:00:00Z`).getUTCDay();
}
