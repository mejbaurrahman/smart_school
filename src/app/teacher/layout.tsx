import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";

export const metadata: Metadata = {
  title: { default: "শিক্ষক প্যানেল", template: "%s — শিক্ষক প্যানেল — স্মার্ট স্কুল" },
};

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <PhoneFrame>{children}</PhoneFrame>;
}
