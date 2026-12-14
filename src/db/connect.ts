import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * With DATABASE_URL set, connect to that Postgres server. Without it, use an
 * embedded Postgres (PGlite) stored in `.data/pglite`, for local development.
 */
export function connect(): DB {
  const url = process.env.DATABASE_URL;
  if (url) return drizzlePostgres(url, { schema }) as unknown as DB;
  const dir = process.env.PGLITE_DIR ?? ".data/pglite";
  mkdirSync(dirname(dir), { recursive: true });
  return drizzlePglite(dir, { schema }) as unknown as DB;
}
