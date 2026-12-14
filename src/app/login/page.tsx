import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/site/Logo";
import { Card } from "@/components/ui/Card";
import { getSessionUser, homeFor } from "@/lib/auth/session";

export const metadata: Metadata = { title: "লগইন" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; denied?: string }> }) {
  const { next, denied } = await searchParams;
  const user = await getSessionUser();
  if (user && !denied) redirect(homeFor(user.role));

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <Logo />
        <Card className="flex flex-col gap-5">
          <div>
            <h1 className="text-[26px]">লগইন</h1>
            <p className="text-muted">অ্যাডমিন, শিক্ষক ও অভিভাবক — সবার জন্য একই লগইন।</p>
          </div>
          {denied && (
            <p role="alert" className="rounded-xl bg-warn-soft px-3.5 py-2.5 text-sm text-warn-ink">
              এই পাতাটি দেখার অনুমতি আপনার অ্যাকাউন্টে নেই। অন্য অ্যাকাউন্টে লগইন করুন।
            </p>
          )}
          <LoginForm next={next} />
        </Card>
      </div>
    </main>
  );
}
