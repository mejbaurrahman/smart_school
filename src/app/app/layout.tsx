import type { Metadata } from "next";
import { PhoneFrame } from "@/components/mobile/Shell";
import { SchoolProvider } from "@/components/school/SchoolProvider";
import { requireSchoolUser } from "@/lib/auth/scope";
import { toPublic } from "@/lib/tenant";

export const metadata: Metadata = {
  title: { default: "অভিভাবক অ্যাপ", template: "%s — অভিভাবক অ্যাপ" },
};

export default async function ParentAppLayout({ children }: { children: React.ReactNode }) {
  const { school } = await requireSchoolUser(["guardian"], "/app");
  return (
    <SchoolProvider school={toPublic(school)}>
      <PhoneFrame>{children}</PhoneFrame>
    </SchoolProvider>
  );
}
