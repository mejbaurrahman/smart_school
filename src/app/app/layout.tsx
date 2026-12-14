import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "অভিভাবক অ্যাপ", template: "%s — অভিভাবক অ্যাপ" },
};

export default async function ParentAppLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["guardian"], "/app");
  return <PhoneFrame>{children}</PhoneFrame>;
}
