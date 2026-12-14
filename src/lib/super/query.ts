import "server-only";
import { and, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { getTableColumns } from "drizzle-orm";
import { TABLES, type TableKey } from "./tables";

/** WHERE clause for the data grid: optional school filter and free-text search. */
export function gridWhere(key: TableKey, schoolId?: string, q?: string): SQL | undefined {
  const cols = getTableColumns(TABLES[key].table as PgTable) as Record<string, PgColumn>;
  const parts: (SQL | undefined)[] = [];
  if (schoolId) {
    if (key === "schools") parts.push(eq(cols.id, schoolId));
    else if (cols.schoolId) parts.push(eq(cols.schoolId, schoolId));
  }
  if (q) {
    const text = Object.entries(cols).filter(([k, c]) => c.columnType === "PgText" && k !== "passwordHash");
    const like = `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    parts.push(or(...text.map(([, c]) => ilike(c, like)), sql`${cols.id}::text = ${q}`));
  }
  const p = parts.filter(Boolean) as SQL[];
  return p.length ? and(...p) : undefined;
}

export function hasSchoolColumn(key: TableKey) {
  return key === "schools" || "schoolId" in getTableColumns(TABLES[key].table as PgTable);
}
