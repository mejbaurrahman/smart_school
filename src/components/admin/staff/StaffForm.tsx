"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage, SelectBox } from "@/components/admin/form";
import { Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { saveStaff, type StaffFormState } from "@/lib/actions/staff";

export type StaffValues = {
  id: string | null;
  name: string;
  designation: string;
  subject: string;
  department: string;
  qualification: string;
  kind: string;
  phone: string;
  email: string;
  staffCode: string;
  sortOrder: string;
  active: boolean;
};

export const DEPARTMENTS = ["প্রশাসন", "বিজ্ঞান", "ভাষা", "মানবিক", "অন্যান্য"];

export function StaffForm({ v, subjects }: { v: StaffValues; subjects: string[] }) {
  const [state, action, pending] = useActionState<StaffFormState, FormData>(saveStaff.bind(null, v.id), {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <Panel className="grid gap-4 md:grid-cols-2">
        <TextField compact label="নাম *" name="name" defaultValue={v.name} required />
        <TextField compact label="পদবি *" name="designation" defaultValue={v.designation} placeholder="যেমন: সহকারী শিক্ষক" required />
        <SelectBox label="ধরন" name="kind" defaultValue={v.kind}>
          <option value="teacher">শিক্ষক</option>
          <option value="staff">স্টাফ / কর্মচারী</option>
        </SelectBox>
        <TextField compact label="বিষয়" name="subject" defaultValue={v.subject} list="subject-list" />
        <datalist id="subject-list">
          {subjects.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        <SelectBox label="বিভাগ (ওয়েবসাইটের ফিল্টার)" name="department" defaultValue={v.department}>
          <option value="">—</option>
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </SelectBox>
        <TextField compact label="শিক্ষাগত যোগ্যতা" name="qualification" defaultValue={v.qualification} />
        <TextField compact label="মোবাইল (এটাই লগইন আইডি)" name="phone" type="tel" defaultValue={v.phone} placeholder="০১XXXXXXXXX" />
        <TextField compact label="ইমেইল" name="email" type="email" defaultValue={v.email} />
        <TextField
          compact
          label="আইডি (নিজে থেকে তৈরি হয়; আইডি কার্ড ও গেট ডিভাইসে)"
          value={v.staffCode}
          placeholder="সংরক্ষণ করলে তৈরি হবে, যেমন T3311260001"
          readOnly
          className="[&_input]:bg-canvas"
        />
        <TextField compact label="তালিকায় ক্রম" name="sortOrder" defaultValue={v.sortOrder} inputMode="numeric" />
        {v.id && (
          <label className="flex items-center gap-2 text-[15px] font-semibold">
            <input type="checkbox" name="active" defaultChecked={v.active} className="size-[18px] accent-brand" />
            কর্মরত (বন্ধ করলে লগইনও বন্ধ হবে)
          </label>
        )}
      </Panel>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "সংরক্ষণ হচ্ছে…" : v.id ? "পরিবর্তন সংরক্ষণ করুন" : "যোগ করুন"}
        </Button>
        <Link href="/admin/staff" className="self-center font-semibold">
          বাতিল
        </Link>
      </div>
    </form>
  );
}
