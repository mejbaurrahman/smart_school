"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { saveStudent, type StudentFormState } from "@/lib/actions/students";

export type StudentValues = {
  id: string | null;
  studentCode: string;
  name: string;
  nameEn: string;
  classLevel: number;
  section: string;
  roll: string;
  gender: string;
  dateOfBirth: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  status: string;
};

const selectCls =
  "box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 font-sans text-[15px] font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

function Select({ label, name, defaultValue, children }: { label: string; name: string; defaultValue: string | number; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-body">
      {label}
      <select name={name} defaultValue={defaultValue} className={selectCls}>
        {children}
      </select>
    </label>
  );
}

export function StudentForm({ v }: { v: StudentValues }) {
  const [state, action, pending] = useActionState<StudentFormState, FormData>(saveStudent.bind(null, v.id), {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <Panel className="grid gap-4 md:grid-cols-2">
        <h2 className="text-xl md:col-span-2">শিক্ষার্থীর তথ্য</h2>
        <TextField compact label="নাম (বাংলায়) *" name="name" defaultValue={v.name} required />
        <TextField compact label="নাম (ইংরেজিতে)" name="nameEn" defaultValue={v.nameEn} />
        <Select label="শ্রেণি *" name="classLevel" defaultValue={v.classLevel}>
          {CLASS_LABELS.map((l, i) => (
            <option key={l} value={i + 1}>
              {l} শ্রেণি
            </option>
          ))}
        </Select>
        <TextField compact label="শাখা" name="section" defaultValue={v.section} placeholder="ক" />
        <TextField compact label="রোল" name="roll" defaultValue={v.roll} inputMode="numeric" />
        <TextField
          compact
          label="শিক্ষার্থী আইডি (নিজে থেকে তৈরি হয়)"
          value={v.studentCode}
          placeholder="সংরক্ষণ করলে তৈরি হবে, যেমন S3311260001"
          readOnly
          className="[&_input]:bg-canvas"
        />
        <Select label="লিঙ্গ" name="gender" defaultValue={v.gender}>
          <option value="">—</option>
          <option>ছেলে</option>
          <option>মেয়ে</option>
          <option>অন্যান্য</option>
        </Select>
        <TextField compact label="জন্ম তারিখ" name="dateOfBirth" type="date" defaultValue={v.dateOfBirth} />
      </Panel>

      <Panel className="grid gap-4 md:grid-cols-2">
        <h2 className="text-xl md:col-span-2">অভিভাবক ও ঠিকানা</h2>
        <TextField compact label="অভিভাবকের নাম" name="guardianName" defaultValue={v.guardianName} />
        <TextField compact label="অভিভাবকের মোবাইল" name="guardianPhone" type="tel" defaultValue={v.guardianPhone} />
        <TextAreaField compact label="ঠিকানা" name="address" rows={2} defaultValue={v.address} className="md:col-span-2" />
        {v.id && (
          <Select label="অবস্থা" name="status" defaultValue={v.status}>
            <option value="active">নিয়মিত</option>
            <option value="left">স্কুল ছেড়েছে</option>
            <option value="graduated">উত্তীর্ণ (পাস করে বেরিয়েছে)</option>
          </Select>
        )}
      </Panel>

      {state.error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "সংরক্ষণ হচ্ছে…" : v.id ? "পরিবর্তন সংরক্ষণ করুন" : "শিক্ষার্থী যোগ করুন"}
        </Button>
        <Link href={v.id ? `/admin/students/${encodeURIComponent(v.studentCode)}` : "/admin/students"} className="self-center font-semibold">
          বাতিল
        </Link>
      </div>
    </form>
  );
}
