import { eq } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader, Callout, Panel } from "@/components/admin/ui";
import { RowForm } from "@/components/super/RowForm";
import { db, schema } from "@/db";
import { fieldsOf, isTableKey, TABLES, toInput } from "@/lib/super/tables";

type Props = { params: Promise<{ table: string; id: string }>; searchParams: Promise<{ saved?: string; school?: string }> };

export const metadata: Metadata = { title: "সারি সম্পাদনা" };

export default async function RowPage({ params, searchParams }: Props) {
  const { table, id } = await params;
  const { saved, school } = await searchParams;
  if (!isTableKey(table)) notFound();
  const meta = TABLES[table];
  const t = meta.table as PgTable;
  const fields = fieldsOf(table);
  const isNew = id === "new";
  const readOnly = "readOnly" in meta;
  if (isNew && readOnly) notFound();

  let values: Record<string, string> = {};
  if (!isNew) {
    if (table !== "sessions" && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const [row] = await db
      .select()
      .from(t)
      .where(eq((t as unknown as { id: PgColumn }).id, id));
    if (!row) notFound();
    values = Object.fromEntries(fields.map((f) => [f.key, toInput(f, (row as Record<string, unknown>)[f.key])]));
  } else if (school) {
    values.schoolId = school;
  }
  const schools = await db.select({ id: schema.schools.id, name: schema.schools.name }).from(schema.schools);

  return (
    <>
      <AdminPageHeader
        title={`${meta.label} — ${isNew ? "নতুন সারি" : "সম্পাদনা"}`}
        subtitle={
          <Link href={`/super/data/${table}`} className="font-semibold">
            ← {meta.label} তালিকায় ফিরুন
          </Link>
        }
      />
      {saved && <Callout tone="success">সংরক্ষিত হয়েছে।</Callout>}
      <Panel>
        <RowForm
          table={table}
          id={isNew ? null : id}
          fields={fields}
          values={values}
          schools={schools}
          readOnly={readOnly}
          isUsers={table === "users"}
          deleteWarning={"note" in meta ? meta.note : undefined}
        />
      </Panel>
    </>
  );
}
