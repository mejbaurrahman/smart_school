import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { IdCard } from "@/components/admin/id-cards/IdCard";
import { AdminPageHeader } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { PrintButton } from "@/components/ui/PrintButton";
import { db, schema } from "@/db";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { todayISO } from "@/lib/dates";
import { getSchool } from "@/lib/school";

export const metadata: Metadata = { title: "আইডি কার্ড প্রিন্ট" };

export default async function IdCardPrintPage({ searchParams }: { searchParams: Promise<{ class?: string; section?: string; color?: string }> }) {
  await requireStaffPage("/admin/id-cards");
  const sp = await searchParams;
  const cls = Math.min(10, Math.max(1, Number(sp.class) || 1));
  const section = sp.section || "ক";
  const accent = /^#[0-9a-f]{6}$/i.test(sp.color ?? "") ? sp.color! : "#4F46E5";
  const [school, students] = await Promise.all([
    getSchool(),
    db
      .select()
      .from(schema.students)
      .where(and(eq(schema.students.classLevel, cls), eq(schema.students.section, section), eq(schema.students.status, "active")))
      .orderBy(asc(schema.students.roll)),
  ]);
  return (
    <>
      <AdminPageHeader
        title={`${CLASS_LABELS[cls - 1]} (${section}) — ${toBn(students.length)}টি কার্ড`}
        subtitle={<Link href="/admin/id-cards">আইডি কার্ড</Link>}
        actions={<PrintButton label="সব কার্ড প্রিন্ট" variant="primary" />}
      />
      <div className="print-area flex flex-wrap justify-center gap-6 rounded-3xl bg-[#E9ECF5] p-6 print:bg-white">
        {students.map((s) => (
          <IdCard key={s.id} school={school} student={s} accent={accent} session={todayISO().slice(0, 4)} />
        ))}
      </div>
    </>
  );
}
