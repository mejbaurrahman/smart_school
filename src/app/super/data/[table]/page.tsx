import { asc, desc, getTableColumns } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader, Callout, Panel, Table, Th } from "@/components/admin/ui";
import { SchoolFilter } from "@/components/super/SchoolFilter";
import { ButtonLink } from "@/components/ui/Button";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";
import { gridWhere, hasSchoolColumn } from "@/lib/super/query";
import { fieldsOf, isTableKey, TABLES, toInput } from "@/lib/super/tables";

const PAGE = 50;

type Props = { params: Promise<{ table: string }>; searchParams: Promise<{ school?: string; q?: string; page?: string; deleted?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { table } = await params;
  return { title: isTableKey(table) ? TABLES[table].label : "টেবিল" };
}

export default async function TableGrid({ params, searchParams }: Props) {
  const { table } = await params;
  if (!isTableKey(table)) notFound();
  const { school, q, page: pageStr, deleted } = await searchParams;
  const page = Math.max(1, Number(pageStr) || 1);
  const meta = TABLES[table];
  const t = meta.table as PgTable;
  const cols = getTableColumns(t) as Record<string, PgColumn>;
  const fields = fieldsOf(table).filter((f) => f.key !== "passwordHash");
  const where = gridWhere(table, school, q?.trim() || undefined);

  const [rows, total, schools] = await Promise.all([
    db
      .select()
      .from(t)
      .where(where)
      .orderBy(cols.createdAt ? desc(cols.createdAt) : asc(cols.id))
      .limit(PAGE)
      .offset((page - 1) * PAGE),
    db.$count(t, where),
    db.select({ id: schema.schools.id, name: schema.schools.name }).from(schema.schools),
  ]);
  const schoolName = new Map(schools.map((s) => [s.id, s.name]));
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (school) u.set("school", school);
    if (q) u.set("q", q);
    u.set("page", String(p));
    return `?${u}`;
  };
  const readOnly = "readOnly" in meta;

  return (
    <>
      <AdminPageHeader
        title={meta.label}
        subtitle={
          <>
            <code>{table}</code> · মোট {toBn(total)} সারি
          </>
        }
        actions={
          !readOnly && (
            <ButtonLink href={`/super/data/${table}/new${school ? `?school=${school}` : ""}`} size="sm">
              + নতুন সারি
            </ButtonLink>
          )
        }
      />
      {deleted && <Callout tone="success">সারিটি মুছে ফেলা হয়েছে।</Callout>}
      {"note" in meta && meta.note && <Callout tone="warn">{meta.note}</Callout>}

      <div className="flex flex-wrap items-end gap-4">
        {hasSchoolColumn(table) && <SchoolFilter schools={schools} value={school} />}
        <form className="flex gap-2" role="search">
          {school && <input type="hidden" name="school" value={school} />}
          <input
            name="q"
            defaultValue={q}
            aria-label="খুঁজুন"
            placeholder="লেখা বা আইডি দিয়ে খুঁজুন"
            className="min-h-[46px] w-64 rounded-xl border border-line-strong bg-white px-3 text-[15px]"
          />
          <button type="submit" className="rounded-xl bg-ink px-4 font-semibold text-white">
            খুঁজুন
          </button>
        </form>
      </div>

      <Panel className="p-0 sm:p-0">
        <Table minWidth={Math.max(720, fields.length * 140)}>
          <thead>
            <tr>
              {fields.map((f) => (
                <Th key={f.key} className="whitespace-nowrap">
                  {f.name}
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const r = row as Record<string, unknown>;
              return (
                <tr key={String(r.id)}>
                  {fields.map((f) => {
                    let text = toInput(f, r[f.key]);
                    if (f.kind === "json") text = JSON.stringify(r[f.key]);
                    if (f.kind === "bool") text = r[f.key] ? "✓" : "✗";
                    const short = text.length > 40 ? `${text.slice(0, 40)}…` : text;
                    return (
                      <td key={f.key} className="max-w-[260px] whitespace-nowrap text-sm" title={text}>
                        {f.primary ? (
                          <Link href={`/super/data/${table}/${r.id}`} className="font-semibold">
                            {text.slice(0, 8)}…
                          </Link>
                        ) : f.key === "schoolId" && typeof r[f.key] === "string" ? (
                          schoolName.get(r[f.key] as string) ?? short
                        ) : (
                          short || <span className="text-muted">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </Table>
        {rows.length === 0 && <p className="p-6 text-muted">কোনো সারি নেই।</p>}
      </Panel>

      {pages > 1 && (
        <nav aria-label="পাতা" className="flex flex-wrap items-center gap-3 text-sm">
          {page > 1 && <Link href={qs(page - 1)}>← আগের পাতা</Link>}
          <span className="text-muted">
            পাতা {toBn(page)} / {toBn(pages)}
          </span>
          {page < pages && <Link href={qs(page + 1)}>পরের পাতা →</Link>}
        </nav>
      )}
    </>
  );
}
