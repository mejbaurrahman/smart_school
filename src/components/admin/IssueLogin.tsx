"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import type { LoginIssueState } from "@/lib/actions/logins";
import { toBn } from "@/lib/bn";
import { formatPhone } from "@/lib/phone";

/** Button that creates a login (or resets its password) and shows the new password once. */
export function IssueLogin({
  action,
  hasLogin,
  label,
}: {
  action: (prev: LoginIssueState) => Promise<LoginIssueState>;
  hasLogin: boolean;
  label: string;
}) {
  const [state, run, pending] = useActionState<LoginIssueState>(action, {});
  return (
    <div className="flex flex-col gap-2">
      <form
        action={run}
        onSubmit={(e) => {
          if (hasLogin && !confirm("পুরনো পাসওয়ার্ড আর কাজ করবে না। নতুন পাসওয়ার্ড তৈরি করবেন?")) e.preventDefault();
        }}
      >
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending ? "তৈরি হচ্ছে…" : hasLogin ? `${label}: নতুন পাসওয়ার্ড` : `${label} তৈরি করুন`}
        </Button>
      </form>
      {state.error && (
        <p role="alert" className="m-0 text-sm font-semibold text-[#B91C1C]">
          {state.error}
        </p>
      )}
      {state.password && (
        <div role="status" className="rounded-xl bg-success-soft px-3.5 py-3 text-sm text-[#166534]">
          {state.created ? "লগইন তৈরি হয়েছে।" : "পাসওয়ার্ড বদলানো হয়েছে।"} এটি একবারই দেখানো হচ্ছে — লিখে রাখুন বা জানিয়ে দিন:
          <div className="mt-1.5 font-mono text-base text-ink">
            মোবাইল: <b>{toBn(formatPhone(state.phone))}</b> · পাসওয়ার্ড: <b>{state.password}</b>
          </div>
        </div>
      )}
    </div>
  );
}
