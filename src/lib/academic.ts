/** School-day constants and grading, shared by admin, teacher and parent screens. */
import { toBn } from "./bn";

/** Routine days: index 0 = Saturday … 5 = Thursday. Friday is the weekly holiday. */
export const ROUTINE_DAYS = ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতি"];
/** Periods: label and start time (24h). */
export const PERIODS: [string, string][] = [
  ["১ম", "08:00"],
  ["২য়", "08:45"],
  ["৩য়", "09:30"],
  ["৪র্থ", "10:30"],
  ["৫ম", "11:15"],
  ["৬ষ্ঠ", "12:00"],
];
/** Arriving after this time counts as late. */
export const LATE_AFTER = "08:00";

/** JS weekday (0 = Sunday) → routine day index, or null on Friday. */
export function routineDay(jsDay: number): number | null {
  return jsDay === 5 ? null : (jsDay + 1) % 7;
}

/** "08:45" → "৮:৪৫" */
export function bnTime(t: string | null | undefined): string {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  const h12 = h > 12 ? h - 12 : h;
  return toBn(`${h12}:${String(m).padStart(2, "0")}`);
}

export function isLate(time: string): boolean {
  const [h, m] = time.split(":").map(Number);
  const [lh, lm] = LATE_AFTER.split(":").map(Number);
  return h * 60 + m > lh * 60 + lm;
}

export const SUBJECT_COLORS = [
  { bg: "#E0E7FF", fg: "#3730A3" },
  { bg: "#DCFCE7", fg: "#166534" },
  { bg: "#FEF3C7", fg: "#92400E" },
  { bg: "#E0F2FE", fg: "#075985" },
  { bg: "#FCE7F3", fg: "#9D174D" },
  { bg: "#EDE9FE", fg: "#5B21B6" },
  { bg: "#CCFBF1", fg: "#115E59" },
  { bg: "#FFEDD5", fg: "#9A3412" },
];
export const subjectColor = (i: number) => SUBJECT_COLORS[((i % 8) + 8) % 8];

/** Bangladesh secondary grading on a percentage. */
export function grade(pct: number) {
  if (pct >= 80) return { g: "A+", pt: 5, bg: "#DCFCE7", fg: "#166534" };
  if (pct >= 70) return { g: "A", pt: 4, bg: "#E0E7FF", fg: "#3730A3" };
  if (pct >= 60) return { g: "A-", pt: 3.5, bg: "#E0F2FE", fg: "#0369A1" };
  if (pct >= 50) return { g: "B", pt: 3, bg: "#FEF3C7", fg: "#92400E" };
  if (pct >= 40) return { g: "C", pt: 2, bg: "#FEF3C7", fg: "#92400E" };
  if (pct >= 33) return { g: "D", pt: 1, bg: "#FFEDD5", fg: "#9A3412" };
  return { g: "F", pt: 0, bg: "#FEE2E2", fg: "#991B1B" };
}

/** GPA from subject percentages; any F makes the result F (0.00). */
export function gpaOf(pcts: number[]): { gpa: number; letter: string } {
  if (pcts.length === 0) return { gpa: 0, letter: "—" };
  const pts = pcts.map((p) => grade(p).pt);
  if (pts.includes(0)) return { gpa: 0, letter: "F" };
  const gpa = pts.reduce((a, b) => a + b, 0) / pts.length;
  const letter = gpa >= 5 ? "A+" : gpa >= 4 ? "A" : gpa >= 3.5 ? "A-" : gpa >= 3 ? "B" : gpa >= 2 ? "C" : "D";
  return { gpa, letter };
}
