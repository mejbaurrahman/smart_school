import type { Metadata } from "next";
import { StudentTable } from "@/components/admin/students/StudentTable";
import { AdminPageHeader, StatCard, StatGrid } from "@/components/admin/ui";
import { Button, ButtonLink } from "@/components/ui/Button";
import { requireRole } from "@/lib/auth/session";
import { toBn } from "@/lib/bn";
import { listStudents } from "@/lib/data/students";

export const metadata: Metadata = { title: "শিক্ষার্থী তালিকা" };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  await requireRole(["school_admin", "staff"], "/admin/students");
  const students = await listStudents();
  const monthAgo = Date.now() - 30 * 864e5;
  const primary = students.filter((s) => s.classLevel <= 5).length;
  return (
    <>
      <AdminPageHeader
        title="শিক্ষার্থী তালিকা"
        subtitle={`মোট ${toBn(students.length)} জন`}
        actions={
          <>
            <Button size="sm" variant="outline" disabled title="শিগগিরই আসছে">
              এক্সেল এক্সপোর্ট
            </Button>
            <ButtonLink size="sm" href="/admin/students/new">
              + নতুন শিক্ষার্থী
            </ButtonLink>
          </>
        }
      />
      <StatGrid>
        <StatCard label="প্রাথমিক (১ম–৫ম)" value={toBn(primary)} />
        <StatCard label="মাধ্যমিক (৬ষ্ঠ–১০ম)" value={toBn(students.length - primary)} />
        <StatCard label="গত ৩০ দিনে নতুন" value={toBn(students.filter((s) => Date.parse(s.createdAt) > monthAgo).length)} />
        <StatCard
          label="উপস্থিতি ৮৫%-এর নিচে"
          value={toBn(students.filter((s) => s.attendance !== null && s.attendance < 85).length)}
          valueClassName="text-[#B45309]"
        />
      </StatGrid>
      <StudentTable students={students} initialQuery={q ?? ""} />
    </>
  );
}
