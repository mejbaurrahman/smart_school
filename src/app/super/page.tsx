import { asc, count } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, Badge, Panel, PanelTitle, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { CreateSchoolForm } from "@/components/super/CreateSchoolForm";
import { db, schema } from "@/db";
import { clearPreview, previewSchool } from "@/lib/actions/super";
import { toBn } from "@/lib/bn";

export const metadata: Metadata = { title: "স্কুলসমূহ" };

export default async function SuperHome() {
  const [schools, studentCounts, userCounts] = await Promise.all([
    db.select().from(schema.schools).orderBy(asc(schema.schools.createdAt)),
    db.select({ id: schema.students.schoolId, n: count() }).from(schema.students).groupBy(schema.students.schoolId),
    db.select({ id: schema.users.schoolId, n: count() }).from(schema.users).groupBy(schema.users.schoolId),
  ]);
  const students = new Map(studentCounts.map((r) => [r.id, r.n]));
  const users = new Map(userCounts.map((r) => [r.id, r.n]));
  const totalStudents = studentCounts.reduce((a, r) => a + r.n, 0);
  const rootDomain = process.env.ROOT_DOMAIN;

  return (
    <>
      <AdminPageHeader
        title="স্কুলসমূহ"
        subtitle="প্ল্যাটফর্মের সব স্কুল, তাদের ওয়েবসাইট ও অ্যাডমিন প্যানেল"
        actions={
          <form action={clearPreview}>
            <button type="submit" className="text-sm font-semibold text-brand-strong underline">
              প্রিভিউ বন্ধ করুন
            </button>
          </form>
        }
      />

      <StatGrid>
        <StatCard label="মোট স্কুল" value={toBn(schools.length)} />
        <StatCard label="সক্রিয় স্কুল" value={toBn(schools.filter((s) => s.active).length)} />
        <StatCard label="মোট শিক্ষার্থী" value={toBn(totalStudents)} />
      </StatGrid>

      <Panel>
        <PanelTitle>সব স্কুল</PanelTitle>
        <Table minWidth={820}>
          <thead>
            <tr>
              <Th>স্কুল</Th>
              <Th>ঠিকানা (ডোমেইন)</Th>
              <Th>শিক্ষার্থী</Th>
              <Th>ব্যবহারকারী</Th>
              <Th>অবস্থা</Th>
              <Th>কাজ</Th>
            </tr>
          </thead>
          <tbody>
            {schools.map((s) => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-2.5">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: s.brandColor }} aria-hidden="true" />
                    <div>
                      <div className="font-semibold">{s.name}</div>
                      <div className="text-sm text-muted">{s.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="text-sm">
                  {s.domain ?? (rootDomain ? `${s.slug}.${rootDomain}` : <span className="text-muted">ডোমেইন নেই</span>)}
                </td>
                <td>{toBn(students.get(s.id) ?? 0)}</td>
                <td>{toBn(users.get(s.id) ?? 0)}</td>
                <td>{s.active ? <Badge tone="success">সক্রিয়</Badge> : <Badge tone="danger">বন্ধ</Badge>}</td>
                <td>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold">
                    <Link href={`/super/data/schools/${s.id}`}>সম্পাদনা</Link>
                    <Link href={`/super/data?school=${s.id}`}>ডেটা</Link>
                    <form action={previewSchool.bind(null, s.slug, "/")}>
                      <button type="submit" className="text-brand-strong hover:text-brand-deep">ওয়েবসাইট</button>
                    </form>
                    <form action={previewSchool.bind(null, s.slug, "/admin")}>
                      <button type="submit" className="text-brand-strong hover:text-brand-deep">অ্যাডমিন প্যানেল</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {schools.length === 0 && <p className="mt-4 text-muted">এখনো কোনো স্কুল নেই। নিচের ফর্ম থেকে প্রথম স্কুল তৈরি করুন।</p>}
      </Panel>

      <Panel>
        <PanelTitle>নতুন স্কুল যোগ করুন</PanelTitle>
        <p className="mb-4 text-sm text-muted">
          স্কুলের সাথে তার প্রথম অ্যাডমিন অ্যাকাউন্টও তৈরি হবে। বাকি তথ্য (ঠিকানা, EIIN, রং, ডোমেইন) পরে সম্পাদনা পাতায় দিন।
        </p>
        <CreateSchoolForm />
      </Panel>
    </>
  );
}
