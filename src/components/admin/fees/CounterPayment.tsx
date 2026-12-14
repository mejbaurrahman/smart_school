"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

export function CounterPayment() {
  const [done, setDone] = useState(false);
  return (
    <Panel className="flex flex-[1_1_320px] flex-col gap-3.5">
      <h2 className="text-xl">কাউন্টারে ফি গ্রহণ</h2>
      <form
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
        }}
      >
        <TextField compact label="শিক্ষার্থী আইডি" defaultValue="SS-২০২২-০৪১৮" onChange={() => setDone(false)} />
        <div className="rounded-xl bg-canvas px-3.5 py-3 text-sm">
          রাফি আহমেদ · ৭ম (ক) · বকেয়া <b>৳ ২,৩০০</b>
        </div>
        <TextField compact label="পরিমাণ" defaultValue="২,৩০০" inputMode="numeric" onChange={() => setDone(false)} />
        <Button type="submit" className="h-[50px]">
          গ্রহণ করুন ও রসিদ প্রিন্ট
        </Button>
      </form>
      {done ? (
        <div role="status" className="rounded-xl bg-success-soft px-3.5 py-3 text-sm font-semibold text-[#166534]">
          গ্রহণ হয়েছে · রসিদ নম্বর SS-R-২০২৬-৮৮১৩
        </div>
      ) : (
        <div className="text-[13px] text-muted">রসিদের কপি অভিভাবকের অ্যাপ ও SMS-এ যাবে।</div>
      )}
    </Panel>
  );
}
