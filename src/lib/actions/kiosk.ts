"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { gateCountToday, recordScan, type ScanResult } from "@/lib/gate";

export type KioskState = { result?: ScanResult; count?: number; at?: number };

/** Gate kiosk: an ID typed on the keypad or read by a QR / ID-card scanner (acts as a keyboard). */
export async function kioskScan(_prev: KioskState, form: FormData): Promise<KioskState> {
  await requireRole(["school_admin", "staff"]);
  const result = await recordScan(String(form.get("code") ?? ""), "গেট কিয়স্ক");
  if (result.ok) {
    revalidatePath("/admin/attendance");
    revalidatePath("/admin");
  }
  return { result, count: await gateCountToday(), at: Date.now() };
}
