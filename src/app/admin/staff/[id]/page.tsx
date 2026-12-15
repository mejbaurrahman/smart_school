import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { IssueLogin } from "@/components/admin/IssueLogin";
import { ApproveSignup } from "@/components/admin/staff/ApproveSignup";
import { StaffForm } from "@/components/admin/staff/StaffForm";
import { AdminPageHeader, Callout, Panel } from "@/components/admin/ui";
import { db, schema } from "@/db";
import { requireStaffPage } from "@/lib/actions/guard";
import { approveStaffLogin, issueStaffLogin, rejectStaffLogin } from "@/lib/actions/logins";
import { toBn } from "@/lib/bn";
import { formatPhone } from "@/lib/phone";

export const metadata: Metadata = { title: "শিক্ষক / স্টাফের তথ্য" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function StaffEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const me = await requireStaffPage("/admin/staff");
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  if (!isNew && !UUID.test(id)) notFound();
  const [row] = isNew ? [] : await db.select().from(schema.staff).where(eq(schema.staff.id, id));
  if (!isNew && !row) notFound();
  const subjects = await db.selectDistinct({ name: schema.subjects.name }).from(schema.subjects).orderBy(asc(schema.subjects.name));
  const [login] = row?.userId ? await db.select().from(schema.users).where(eq(schema.users.id, row.userId)) : [];
  const canEdit = me.role === "school_admin" || me.role === "super_admin";

  return (
    <>
      <AdminPageHeader
        title={isNew ? "নতুন শিক্ষক / স্টাফ" : row!.name}
        subtitle={
          <>
            <Link href="/admin/staff">শিক্ষক ও স্টাফ</Link> › {isNew ? "নতুন" : "তথ্য"}
          </>
        }
      />
      {saved && <Callout tone="success">সংরক্ষিত হয়েছে।</Callout>}
      {!canEdit && <Callout tone="warn">শুধু প্রধান শিক্ষক (স্কুল অ্যাডমিন) এই তথ্য বদলাতে পারেন।</Callout>}
      <StaffForm
        subjects={subjects.map((s) => s.name)}
        v={{
          id: row?.id ?? null,
          name: row?.name ?? "",
          designation: row?.designation ?? "",
          subject: row?.subject ?? "",
          department: row?.department ?? "",
          qualification: row?.qualification ?? "",
          kind: row?.kind ?? "teacher",
          phone: row?.phone ?? "",
          email: row?.email ?? "",
          staffCode: row?.staffCode ?? "",
          sortOrder: String(row?.sortOrder ?? 0),
          active: row?.active ?? true,
        }}
      />
      {row && canEdit && (
        <Panel className="flex flex-col gap-3">
          <h2 className="text-xl">অ্যাপে লগইন</h2>
          {login?.pending ? (
            <>
              <Callout tone="warn">
                {row.name} নিজে রেজিস্ট্রেশন করেছেন (মোবাইল {toBn(formatPhone(login.phone))})। অনুমোদন দিলে তিনি নিজের পাসওয়ার্ড দিয়ে লগইন
                করতে পারবেন।
              </Callout>
              <ApproveSignup approve={approveStaffLogin.bind(null, row.id)} reject={rejectStaffLogin.bind(null, row.id)} />
            </>
          ) : (
            <>
              <p className="m-0 text-[15px] text-muted">
                {login
                  ? `লগইন আছে — মোবাইল ${toBn(formatPhone(login.phone))}${login.active ? "" : " (বন্ধ)"}`
                  : "এখনো লগইন নেই। মোবাইল নম্বর সংরক্ষণ করে লগইন তৈরি করুন, অথবা শিক্ষক নিজে /register পাতায় নিজের আইডি ও মোবাইল নম্বর দিয়ে রেজিস্ট্রেশন করতে পারেন।"}
              </p>
              <IssueLogin action={issueStaffLogin.bind(null, row.id)} hasLogin={!!login} label="লগইন" />
            </>
          )}
        </Panel>
      )}
    </>
  );
}
