/**
 * Read `.env` (and `.env.local`) so the database scripts use the same
 * settings as the website. Values already set in the shell win.
 */
import { existsSync } from "node:fs";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

/** Which database the scripts will write to, without the password. */
export function describeDatabase(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return `built-in database in ${process.env.PGLITE_DIR ?? ".data/pglite"} (DATABASE_URL is not set)`;
  try {
    const u = new URL(url);
    return `${u.hostname}${u.pathname}`;
  } catch {
    return "DATABASE_URL (could not read the address — check it is a full postgresql:// link)";
  }
}
