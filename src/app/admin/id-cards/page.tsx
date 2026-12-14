import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { IdCardDesigner } from "@/components/admin/id-cards/IdCardDesigner";
import { AdminPageHeader, Callout } from "@/components/admin/ui";
import { db, schema } from "@/db";
import { requireStaffPage } from "@/lib/actions/guard";
import { todayISO } from "@/lib/dates";

export const metadata: Metadata = { title: "ডিজিটাল আইডি কার্ড" };

export default async function IdCardsPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  await requireStaffPage("/admin/id-cards");
  const { code } = await searchParams;
  const q = code?.trim().toUpperCase();
  const [student] = q
    ? await db.select().from(schema.students).where(eq(schema.students.studentCode, q))
    : await db.select().from(schema.students).where(eq(schema.students.status, "active")).orderBy(asc(schema.students.classLevel), asc(schema.students.roll)).limit(1);
  const session = todayISO().slice(0, 4);
  return (
    <>
      <AdminPageHeader title="ডিজিটাল আইডি কার্ড" subtitle="QR কোডসহ কার্ড — হাজিরা, লাইব্রেরি আর ফি কাউন্টারে স্ক্যান হয়" />
      {q && !student && <Callout tone="warn">আইডি {q} পাওয়া যায়নি।</Callout>}
      <IdCardDesigner
        session={session}
        student={student ?? null}
        classLink={student ? `/admin/id-cards/print?class=${student.classLevel}&section=${encodeURIComponent(student.section)}` : null}
      />
    </>
  );
}
