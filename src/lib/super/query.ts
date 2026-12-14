import "server-only";
import { getTableColumns, ilike, or, sql, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { TABLES, type TableKey } from "./tables";

/** WHERE clause for the data grid: free-text search over text columns, or an exact id. */
export function gridWhere(key: TableKey, q?: string): SQL | undefined {
  if (!q) return undefined;
  const cols = getTableColumns(TABLES[key].table as PgTable) as Record<string, PgColumn>;
  const text = Object.entries(cols).filter(([k, c]) => c.columnType === "PgText" && k !== "passwordHash");
  const like = `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
  return or(...text.map(([, c]) => ilike(c, like)), sql`${cols.id}::text = ${q}`);
}
