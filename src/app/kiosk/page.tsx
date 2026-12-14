import type { Metadata } from "next";
import { GateKiosk } from "@/components/kiosk/GateKiosk";
import { requireRole } from "@/lib/auth/session";
import { LATE_AFTER } from "@/lib/academic";
import { gateCountToday } from "@/lib/gate";

export const metadata: Metadata = { title: "গেট হাজিরা" };

export default async function KioskPage() {
  await requireRole(["school_admin", "staff"], "/kiosk");
  return <GateKiosk initialCount={await gateCountToday()} lateAfter={LATE_AFTER} />;
}
