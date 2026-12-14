import "server-only";
import { db, schema } from "@/db";
import { requireRole } from "@/lib/auth/session";

/** For server actions on the school admin screens. */
export function requireStaff() {
  return requireRole(["school_admin", "staff"]);
}

export function logAction(userId: string, action: string, table: string, rowId: string | null, changes: unknown) {
  return db.insert(schema.auditLog).values({ userId, action, tableName: table, rowId, changes: changes as object });
}
