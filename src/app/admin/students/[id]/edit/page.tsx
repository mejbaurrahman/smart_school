import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudentForm } from "@/components/admin/students/StudentForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth/session";
import { getStudent } from "@/lib/data/students";

export const metadata: Metadata = { title: "শিক্ষার্থীর তথ্য সম্পাদনা" };

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["school_admin", "staff"], "/admin/students");
  const code = decodeURIComponent((await params).id);
  const r = await getStudent(code);
  if (!r) notFound();
  const s = r.student;
  return (
    <>
      <AdminPageHeader
        title="তথ্য সম্পাদনা"
        subtitle={
          <>
            <Link href="/admin/students">শিক্ষার্থী তালিকা</Link> ›{" "}
            <Link href={`/admin/students/${encodeURIComponent(code)}`}>{s.name}</Link> › সম্পাদনা
          </>
        }
      />
      <StudentForm
        v={{
          id: s.id,
          studentCode: s.studentCode,
          name: s.name,
          nameEn: s.nameEn ?? "",
          classLevel: s.classLevel,
          section: s.section,
          roll: s.roll === null ? "" : String(s.roll),
          gender: s.gender ?? "",
          dateOfBirth: s.dateOfBirth ?? "",
          guardianName: s.guardianName ?? "",
          guardianPhone: s.guardianPhone ?? "",
          address: s.address ?? "",
          status: s.status,
        }}
      />
    </>
  );
}
