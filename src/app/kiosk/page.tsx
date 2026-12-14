import type { Metadata } from "next";
import { GateKiosk } from "@/components/kiosk/GateKiosk";

export const metadata: Metadata = { title: "গেট ফিঙ্গারপ্রিন্ট ডিভাইস" };

export default function KioskPage() {
  return <GateKiosk />;
}
