import type { Metadata } from "next";
import { StudentTable } from "@/components/admin/students/StudentTable";
import { AdminPageHeader, StatCard, StatGrid } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "শিক্ষার্থী তালিকা" };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return (
    <>
      <AdminPageHeader
        title="শিক্ষার্থী তালিকা"
        subtitle="মোট ১,২৪৮ জন · নমুনা ডেটা"
        actions={
          <>
            <Button size="sm" variant="outline">এক্সেল এক্সপোর্ট</Button>
            <Button size="sm">+ নতুন শিক্ষার্থী</Button>
          </>
        }
      />
      <StatGrid>
        <StatCard label="প্রাথমিক (১ম–৫ম)" value="৫৬২" />
        <StatCard label="মাধ্যমিক (৬ষ্ঠ–১০ম)" value="৬৮৬" />
        <StatCard label="এই মাসে নতুন ভর্তি" value="২৪" />
        <StatCard label="উপস্থিতি ৮৫%-এর নিচে" value="৩৭" valueClassName="text-[#B45309]" />
      </StatGrid>
      <StudentTable initialQuery={q ?? ""} />
    </>
  );
}
