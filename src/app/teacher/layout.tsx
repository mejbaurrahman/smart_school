import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";
import { SchoolProvider } from "@/components/school/SchoolProvider";
import { requireSchoolUser } from "@/lib/auth/scope";
import { toPublic } from "@/lib/tenant";

export const metadata: Metadata = {
  title: { default: "শিক্ষক প্যানেল", template: "%s — শিক্ষক প্যানেল" },
};

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { school } = await requireSchoolUser(["teacher"], "/teacher");
  return (
    <SchoolProvider school={toPublic(school)}>
      <PhoneFrame>{children}</PhoneFrame>
    </SchoolProvider>
  );
}
