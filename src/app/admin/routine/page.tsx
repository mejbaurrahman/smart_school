import type { Metadata } from "next";
import { RoutineBuilder } from "@/components/admin/routine/RoutineBuilder";
import { AdminPageHeader } from "@/components/admin/ui";
import { PrintButton } from "@/components/ui/PrintButton";
import { requireStaffPage } from "@/lib/actions/guard";
import { routineFor, routineSections } from "@/lib/data/routine";

export const metadata: Metadata = { title: "ক্লাস রুটিন তৈরি" };

export default async function RoutinePage({ searchParams }: { searchParams: Promise<{ class?: string; section?: string }> }) {
  await requireStaffPage("/admin/routine");
  const sp = await searchParams;
  const cls = Math.min(10, Math.max(1, Number(sp.class) || 7));
  const sections = await routineSections(cls);
  const section = sp.section && (sections.includes(sp.section) || /^[ঀ-৿A-Za-z]{1,3}$/.test(sp.section)) ? sp.section : (sections[0] ?? "ক");
  const data = await routineFor(cls, section);
  return (
    <>
      <AdminPageHeader
        title="ক্লাস রুটিন তৈরি"
        subtitle="বাম পাশ থেকে বিষয় বেছে নিন, তারপর রুটিনের ঘরে চাপুন"
        actions={<PrintButton label="PDF / প্রিন্ট" />}
      />
      <RoutineBuilder key={`${cls}-${section}`} classLevel={cls} section={section} sections={sections.length ? sections : [section]} {...data} />
    </>
  );
}
