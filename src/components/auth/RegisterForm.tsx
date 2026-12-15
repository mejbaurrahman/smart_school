"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { register, type RegisterState } from "@/lib/actions/auth";

export function RegisterForm() {
  const [state, action, pending] = useActionState<RegisterState, FormData>(register, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <TextField label="শিক্ষার্থী আইডি" name="code" placeholder="SS-2026-0001" autoComplete="off" required />
      <TextField label="অভিভাবকের মোবাইল নম্বর (স্কুলে দেওয়া)" name="phone" type="tel" inputMode="tel" autoComplete="username" placeholder="০১XXXXXXXXX" required />
      <TextField label="আপনার নাম" name="name" autoComplete="name" required />
      <TextField label="পাসওয়ার্ড (অন্তত ৮ অক্ষর)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <TextField label="পাসওয়ার্ড আবার" name="again" type="password" autoComplete="new-password" required />
      {state.error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "অ্যাকাউন্ট খোলা হচ্ছে…" : "রেজিস্টার করুন"}
      </Button>
    </form>
  );
}
