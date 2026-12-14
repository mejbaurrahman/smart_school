import type { Metadata } from "next";
import { GateKiosk } from "@/components/kiosk/GateKiosk";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "গেট ফিঙ্গারপ্রিন্ট ডিভাইস" };

export default async function KioskPage() {
  await requireRole(["school_admin", "staff"], "/kiosk");
  return <GateKiosk />;
}
