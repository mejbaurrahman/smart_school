import type { Metadata } from "next";
import Link from "next/link";
import { StudentForm } from "@/components/admin/students/StudentForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "নতুন শিক্ষার্থী" };

export default async function NewStudentPage() {
  await requireRole(["school_admin", "staff"], "/admin/students/new");
  return (
    <>
      <AdminPageHeader
        title="নতুন শিক্ষার্থী"
        subtitle={
          <>
            <Link href="/admin/students">শিক্ষার্থী তালিকা</Link> › নতুন
          </>
        }
      />
      <StudentForm
        v={{ id: null, studentCode: "", name: "", nameEn: "", classLevel: 1, section: "ক", roll: "", gender: "", dateOfBirth: "", guardianName: "", guardianPhone: "", address: "", status: "active" }}
      />
    </>
  );
}
