import type { PgTable } from "drizzle-orm/pg-core";
import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { AdminPageHeader, Panel } from "@/components/admin/ui";
import { SchoolFilter } from "@/components/super/SchoolFilter";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";
import { gridWhere, hasSchoolColumn } from "@/lib/super/query";
import { TABLES, type TableKey } from "@/lib/super/tables";

export const metadata: Metadata = { title: "সব ডেটা টেবিল" };

export default async function DataHome({ searchParams }: { searchParams: Promise<{ school?: string }> }) {
  const { school } = await searchParams;
  const schools = await db.select({ id: schema.schools.id, name: schema.schools.name }).from(schema.schools).orderBy(asc(schema.schools.createdAt));
  const keys = Object.keys(TABLES) as TableKey[];
  const counts = await Promise.all(
    keys.map((k) => (school && !hasSchoolColumn(k) ? Promise.resolve(null) : db.$count(TABLES[k].table as PgTable, gridWhere(k, school)))),
  );

  return (
    <>
      <AdminPageHeader title="সব ডেটা টেবিল" subtitle="যেকোনো টেবিলের কাঁচা ডেটা দেখুন, যোগ করুন, বদলান বা মুছুন। প্রতিটি পরিবর্তন অডিট লগে থাকে।" />
      <SchoolFilter schools={schools} value={school} />
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))" }}>
        {keys.map((k, i) => (
          <Link key={k} href={`/super/data/${k}${school ? `?school=${school}` : ""}`} className="text-ink hover:text-ink">
            <Panel className="flex h-full flex-col gap-1 p-5 hover:border-brand">
              <span className="font-display text-lg font-bold">{TABLES[k].label}</span>
              <code className="text-xs text-muted">{k}</code>
              <span className="mt-2 text-2xl font-bold">{counts[i] === null ? "—" : toBn(counts[i] as number)}</span>
              {"readOnly" in TABLES[k] && <span className="text-xs text-muted">শুধু দেখা যাবে</span>}
            </Panel>
          </Link>
        ))}
      </div>
    </>
  );
}
