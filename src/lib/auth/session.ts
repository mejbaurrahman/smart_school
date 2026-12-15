import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import type { Role, User } from "@/db/schema";

const COOKIE = "ss_session";
const DAYS = 30;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.insert(schema.sessions).values({ id: digest(token), userId, expiresAt });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, digest(token)));
  jar.delete(COOKIE);
}

export type SessionUser = Omit<User, "passwordHash">;

/** The signed-in user for this request, or null. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, digest(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  if (!row || !row.user.active || row.user.pending) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...user } = row.user;
  return user;
});

/** Redirect to login unless the user has one of `roles`. Super admins always pass. */
export async function requireRole(roles: readonly Role[], next = "/"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.role !== "super_admin" && !roles.includes(user.role)) redirect("/login?denied=1");
  return user;
}

export async function requireSuperAdmin(): Promise<SessionUser> {
  return requireRole([], "/super");
}

/** Where each role lands after signing in. */
export function homeFor(role: Role): string {
  switch (role) {
    case "president":
      return "/admin/complaints";
    case "super_admin":
      return "/super";
    case "school_admin":
    case "staff":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "guardian":
      return "/app";
  }
}
