import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "শিক্ষক প্যানেল", template: "%s — শিক্ষক প্যানেল" },
};

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["teacher"], "/teacher");
  return <PhoneFrame>{children}</PhoneFrame>;
}
