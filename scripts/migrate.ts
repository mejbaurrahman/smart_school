/** Apply pending migrations from ./drizzle to the configured database. */
import { describeDatabase } from "./load-env";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import { connect } from "../src/db/connect";

async function main() {
  console.log(`Database: ${describeDatabase()}`);
  const db = connect();
  const opts = { migrationsFolder: "./drizzle" };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (process.env.DATABASE_URL) await migratePostgres(db as any, opts);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  else await migratePglite(db as any, opts);
  console.log("Migrations applied.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e?.cause ?? e);
  process.exit(1);
});
