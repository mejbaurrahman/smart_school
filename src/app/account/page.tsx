import type { Metadata } from "next";
import Link from "next/link";
import { PasswordForm } from "@/components/auth/PasswordForm";
import { Logo } from "@/components/site/Logo";
import { Card } from "@/components/ui/Card";
import { homeFor, requireRole } from "@/lib/auth/session";
import { toBn } from "@/lib/bn";
import { formatPhone } from "@/lib/phone";

export const metadata: Metadata = { title: "আমার অ্যাকাউন্ট" };

export default async function AccountPage() {
  const me = await requireRole(["school_admin", "staff", "teacher", "guardian", "president"], "/account");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <Logo />
        <Card className="flex flex-col gap-5">
          <div>
            <h1 className="text-[26px]">আমার অ্যাকাউন্ট</h1>
            <p className="text-muted">
              {me.name} · লগইন মোবাইল {toBn(formatPhone(me.phone))}
            </p>
          </div>
          <PasswordForm />
          <Link href={homeFor(me.role)} className="font-semibold">
            ← ফিরে যান
          </Link>
        </Card>
      </div>
    </main>
  );
}
