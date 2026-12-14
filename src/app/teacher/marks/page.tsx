import type { Metadata } from "next";
import { MarksEntry } from "@/components/teacher/MarksEntry";

export const metadata: Metadata = { title: "নম্বর এন্ট্রি" };

export default function MarksPage() {
  return <MarksEntry />;
}
