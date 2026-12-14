import type { Metadata } from "next";
import { GateKiosk } from "@/components/kiosk/GateKiosk";
import { SchoolProvider } from "@/components/school/SchoolProvider";
import { requireSchoolUser } from "@/lib/auth/scope";
import { toPublic } from "@/lib/tenant";

export const metadata: Metadata = { title: "গেট ফিঙ্গারপ্রিন্ট ডিভাইস" };

export default async function KioskPage() {
  const { school } = await requireSchoolUser(["school_admin", "staff"], "/kiosk");
  return (
    <SchoolProvider school={toPublic(school)}>
      <GateKiosk />
    </SchoolProvider>
  );
}
