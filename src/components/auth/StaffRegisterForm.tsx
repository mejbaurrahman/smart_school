"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { registerStaff, type StaffRegisterState } from "@/lib/actions/auth";

export function StaffRegisterForm() {
  const [state, action, pending] = useActionState<StaffRegisterState, FormData>(registerStaff, {});
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4">
      <TextField label="শিক্ষক / স্টাফ আইডি" name="code" placeholder="T3311260001" autoComplete="off" required />
      <TextField label="মোবাইল নম্বর (স্কুলে দেওয়া)" name="phone" type="tel" inputMode="tel" autoComplete="username" placeholder="০১XXXXXXXXX" required />
      <TextField label="পাসওয়ার্ড (অন্তত ৮ অক্ষর)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <TextField label="পাসওয়ার্ড আবার" name="again" type="password" autoComplete="new-password" required />
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "জমা হচ্ছে…" : "রেজিস্ট্রেশন জমা দিন"}
      </Button>
    </form>
  );
}
