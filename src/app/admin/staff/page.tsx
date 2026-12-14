import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { AdminPageHeader, Badge, Panel, StatCard, StatGrid, Table, Th } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { db, schema } from "@/db";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { formatPhone } from "@/lib/phone";

export const metadata: Metadata = { title: "শিক্ষক ও স্টাফ" };

export default async function StaffListPage() {
  await requireStaffPage("/admin/staff");
  const rows = await db.select().from(schema.staff).orderBy(asc(schema.staff.sortOrder), asc(schema.staff.name));
  const active = rows.filter((r) => r.active);
  return (
    <>
      <AdminPageHeader
        title="শিক্ষক ও স্টাফ"
        subtitle="এখানে যোগ করা শিক্ষকরা ওয়েবসাইটের শিক্ষক তালিকা, রুটিন ও শিক্ষক অ্যাপে দেখা যান"
        actions={<ButtonLink size="sm" href="/admin/staff/new">+ নতুন যোগ করুন</ButtonLink>}
      />
      <StatGrid>
        <StatCard label="শিক্ষক" value={toBn(active.filter((r) => r.kind === "teacher").length)} />
        <StatCard label="স্টাফ" value={toBn(active.filter((r) => r.kind !== "teacher").length)} />
        <StatCard label="অ্যাপে লগইন আছে" value={toBn(active.filter((r) => r.userId).length)} />
      </StatGrid>
      <Panel>
        {rows.length === 0 ? (
          <p className="text-muted">এখনো কেউ যোগ করা হয়নি।</p>
        ) : (
          <Table minWidth={760}>
            <thead>
              <tr>
                <Th className="w-[28%]">নাম</Th>
                <Th className="w-[22%]">পদবি ও বিষয়</Th>
                <Th className="w-[12%]">আইডি</Th>
                <Th className="w-[18%]">মোবাইল</Th>
                <Th className="w-[20%]">অবস্থা</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="font-semibold">
                    <Link href={`/admin/staff/${r.id}`}>{r.name}</Link>
                  </th>
                  <td>
                    {r.designation}
                    {r.subject && <div className="text-[13px] text-muted">{r.subject}</div>}
                  </td>
                  <td>{r.staffCode ?? "—"}</td>
                  <td>{r.phone ? toBn(formatPhone(r.phone)) : "—"}</td>
                  <td className="flex flex-wrap gap-1.5">
                    {!r.active ? <Badge tone="neutral">কর্মরত নন</Badge> : r.userId ? <Badge tone="success">লগইন আছে</Badge> : <Badge tone="warn">লগইন নেই</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
