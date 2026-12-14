"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { changePassword, type PasswordState } from "@/lib/actions/account";

export function PasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <TextField label="বর্তমান পাসওয়ার্ড" name="current" type="password" autoComplete="current-password" required />
      <TextField label="নতুন পাসওয়ার্ড (অন্তত ৮ অক্ষর)" name="next" type="password" autoComplete="new-password" minLength={8} required />
      <TextField label="নতুন পাসওয়ার্ড আবার" name="again" type="password" autoComplete="new-password" required />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "সংরক্ষণ হচ্ছে…" : "পাসওয়ার্ড বদলান"}
      </Button>
    </form>
  );
}
