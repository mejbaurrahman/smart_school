"use client";

import { useActionState } from "react";
import { CLASS_LABELS } from "@/components/home/data";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { createBills, type BillState } from "@/lib/actions/fees";

export function BillForm() {
  const [state, action, pending] = useActionState<BillState, FormData>(createBills, {});
  return (
    <form action={action} className="grid gap-3.5 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
        শ্রেণি
        <select name="classLevel" defaultValue="all" className="min-h-[46px] rounded-xl border border-line-strong bg-white px-3 text-[15px] font-normal">
          <option value="all">সব শ্রেণি</option>
          {CLASS_LABELS.map((l, i) => (
            <option key={l} value={i + 1}>
              {l} শ্রেণি
            </option>
          ))}
        </select>
      </label>
      <TextField compact label="শাখা (খালি = সব শাখা)" name="section" />
      <TextField compact label="বিলের নাম" name="title" required placeholder="জানুয়ারি ২০২৭ মাসের বেতন" className="sm:col-span-2" />
      <TextField compact label="পরিমাণ (টাকা)" name="amount" inputMode="numeric" required />
      <TextField compact label="শেষ তারিখ" name="dueDate" type="date" />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "তৈরি হচ্ছে…" : "বিল তৈরি করুন"}
        </Button>
        {state.ok && <span role="status" className="text-sm font-semibold text-success">{state.ok}</span>}
        {state.error && <span role="alert" className="text-sm font-semibold text-[#B91C1C]">{state.error}</span>}
      </div>
    </form>
  );
}
