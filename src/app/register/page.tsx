import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { StaffRegisterForm } from "@/components/auth/StaffRegisterForm";
import { Logo } from "@/components/site/Logo";
import { Card } from "@/components/ui/Card";
import { getSessionUser, homeFor } from "@/lib/auth/session";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "রেজিস্টার" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect(homeFor(user.role));
  const teacher = (await searchParams).as === "teacher";

  const tab = (active: boolean) =>
    cn(
      "flex-1 rounded-lg px-3 py-2 text-center text-[15px] font-semibold no-underline",
      active ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink",
    );

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <Logo />
        <Card className="flex flex-col gap-5">
          <nav aria-label="কে রেজিস্টার করছেন" className="flex gap-1 rounded-xl bg-canvas p-1">
            <Link href="/register" className={tab(!teacher)} aria-current={!teacher ? "page" : undefined}>
              অভিভাবক
            </Link>
            <Link href="/register?as=teacher" className={tab(teacher)} aria-current={teacher ? "page" : undefined}>
              শিক্ষক / স্টাফ
            </Link>
          </nav>
          {teacher ? (
            <>
              <div>
                <h1 className="text-[26px]">শিক্ষক রেজিস্ট্রেশন</h1>
                <p className="text-muted">
                  স্কুলের দেওয়া আইডি (যেমন T3311260001) ও স্কুলে দেওয়া মোবাইল নম্বর দিন। প্রধান শিক্ষক অনুমোদন দিলে লগইন করতে পারবেন। আইডি জানা না
                  থাকলে অফিসে জিজ্ঞেস করুন।
                </p>
              </div>
              <StaffRegisterForm />
            </>
          ) : (
            <>
              <div>
                <h1 className="text-[26px]">অভিভাবক রেজিস্ট্রেশন</h1>
                <p className="text-muted">সন্তানের শিক্ষার্থী আইডি ও স্কুলে দেওয়া মোবাইল নম্বর দিয়ে অ্যাকাউন্ট খুলুন।</p>
              </div>
              <RegisterForm />
            </>
          )}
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
