import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { todayISO } from "@/lib/dates";
import { getSchool } from "@/lib/school";

/**
 * IDs for the ID card, gate device and logins:
 *   S + EIIN + 2-digit year + 4-digit serial → S3311260000, S3311260001 … (students)
 *   T + EIIN + 2-digit year + 4-digit serial → T3311260000 … (teachers and staff)
 * The serial counts up within each prefix, so it starts again at 0000 each year.
 * The year is the year the record is created and never changes afterwards.
 */
export type CodeKind = "S" | "T";

const SERIAL_DIGITS = 4;

export class CodeError extends Error {}

/** The school's EIIN as Latin digits, or a CodeError telling the admin what to do. */
async function eiin(): Promise<string> {
  const raw = (await getSchool()).eiin ?? "";
  const digits = raw.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).trim();
  if (!/^\d+$/.test(digits)) {
    throw new CodeError("স্কুলের EIIN নম্বর দেওয়া নেই, তাই আইডি তৈরি করা যাচ্ছে না। সুপার অ্যাডমিনকে স্কুলের তথ্যে EIIN নম্বর দিতে বলুন।");
  }
  return digits;
}

export async function codePrefix(kind: CodeKind): Promise<string> {
  return `${kind}${await eiin()}${todayISO().slice(2, 4)}`;
}

/** The next free ID for `kind` (one more than the highest of this year). */
export async function nextCode(kind: CodeKind): Promise<string> {
  const prefix = await codePrefix(kind);
  const col = kind === "S" ? schema.students.studentCode : schema.staff.staffCode;
  const table = kind === "S" ? schema.students : schema.staff;
  const pattern = `^${prefix}[0-9]{${SERIAL_DIGITS}}$`;
  const [row] = await db
    .select({ max: sql<string | null>`max(${col})` })
    .from(table)
    .where(sql`${col} ~ ${pattern}`);
  const serial = row?.max ? Number(row.max.slice(prefix.length)) + 1 : 0;
  if (serial >= 10 ** SERIAL_DIGITS) throw new CodeError("এই বছরের সব আইডি নম্বর ব্যবহার হয়ে গেছে।");
  return prefix + String(serial).padStart(SERIAL_DIGITS, "0");
}

/** Postgres unique_violation, e.g. two people saved a new student at the same moment. */
export function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

/**
 * Insert a row with a fresh ID, retrying with the next serial if another insert
 * took the same ID first. `insert` receives the code to use.
 */
export async function insertWithCode<T>(kind: CodeKind, insert: (code: string) => Promise<T>): Promise<{ code: string; row: T }> {
  for (let attempt = 0; ; attempt++) {
    // After a clash the max includes the row that won, so this yields the next serial.
    const code = await nextCode(kind);
    try {
      return { code, row: await insert(code) };
    } catch (e) {
      if (attempt < 4 && isUniqueViolation(e)) continue;
      throw e;
    }
  }
}
