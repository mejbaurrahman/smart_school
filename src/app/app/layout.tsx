import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";

export const metadata: Metadata = {
  title: { default: "অভিভাবক অ্যাপ", template: "%s — অভিভাবক অ্যাপ — স্মার্ট স্কুল" },
};

export default function ParentAppLayout({ children }: { children: React.ReactNode }) {
  return <PhoneFrame>{children}</PhoneFrame>;
}
