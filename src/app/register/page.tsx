import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Logo } from "@/components/site/Logo";
import { Card } from "@/components/ui/Card";
import { getSessionUser, homeFor } from "@/lib/auth/session";

export const metadata: Metadata = { title: "রেজিস্টার" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(homeFor(user.role));

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <Logo />
        <Card className="flex flex-col gap-5">
          <div>
            <h1 className="text-[26px]">অভিভাবক রেজিস্ট্রেশন</h1>
            <p className="text-muted">
              সন্তানের শিক্ষার্থী আইডি ও স্কুলে দেওয়া মোবাইল নম্বর দিয়ে অ্যাকাউন্ট খুলুন। শিক্ষক ও কর্মচারীদের লগইন স্কুল অফিস থেকে দেওয়া হয়।
            </p>
          </div>
          <RegisterForm />
          <p className="text-center text-sm text-muted">
            আগেই অ্যাকাউন্ট আছে?{" "}
            <Link href="/login" className="font-semibold text-brand-strong underline-offset-2 hover:underline">
              লগইন করুন
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
