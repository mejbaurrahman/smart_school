"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { createSchool, type FormState } from "@/lib/actions/super";

export function CreateSchoolForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createSchool, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <TextField compact label="স্কুলের নাম" name="name" required placeholder="যেমন: আদর্শ উচ্চ বিদ্যালয়" />
      <TextField
        compact
        label="স্লাগ (সাবডোমেইন)"
        name="slug"
        required
        pattern="[a-z0-9][a-z0-9\-]{1,40}"
        placeholder="adarsha"
        title="ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও -"
      />
      <TextField compact label="অ্যাডমিনের নাম" name="adminName" placeholder="প্রধান শিক্ষক" />
      <TextField compact label="অ্যাডমিনের ইমেইল" name="adminEmail" type="email" required />
      <TextField compact label="অ্যাডমিনের পাসওয়ার্ড" name="adminPassword" type="password" minLength={8} required autoComplete="new-password" />
      <div className="flex items-end">
        <Button type="submit" size="sm" disabled={pending} className="w-full">
          {pending ? "তৈরি হচ্ছে…" : "স্কুল তৈরি করুন"}
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B] sm:col-span-2">
          {state.error}
        </p>
      )}
    </form>
  );
}
