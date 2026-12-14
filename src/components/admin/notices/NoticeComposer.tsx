"use client";

import { useState } from "react";
import { Badge, Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

const AUDIENCES: [string, number][] = [
  ["সব অভিভাবক", 1248],
  ["৭ম শ্রেণি", 126],
  ["সব শিক্ষক", 58],
  ["বকেয়া ফি অভিভাবক", 184],
  ["স্কুল বাস ব্যবহারকারী", 310],
];
const CHANNELS = ["অ্যাপ পুশ নোটিফিকেশন", "SMS", "ওয়েবসাইট নোটিশ বোর্ড"];
/** A Bangla (Unicode) SMS segment holds 70 characters. */
const SMS_SEGMENT = 70;

const RECENT = [
  { title: "বার্ষিক পরীক্ষার ফলাফল প্রকাশ", sub: "সব অভিভাবক · অ্যাপ + SMS · ১০ ডিসে", scheduled: false },
  { title: "ডিসেম্বরের বেতন পরিশোধের অনুরোধ", sub: "বকেয়া অভিভাবক (১৮৪) · SMS · ০৯ ডিসে", scheduled: false },
  { title: "বিজয় দিবস অনুষ্ঠান", sub: "সবাই · অ্যাপ + ওয়েবসাইট · ১৫ ডিসে, সকাল ৮টা", scheduled: true },
  { title: "শীতকালীন ছুটি", sub: "সবাই · অ্যাপ + ওয়েবসাইট · ০১ ডিসে", scheduled: false },
];

export function NoticeComposer() {
  const [msg, setMsg] = useState(
    "আগামী ১৯ ডিসেম্বর সকাল ১০টায় ৭ম শ্রেণির অভিভাবক সভা অনুষ্ঠিত হবে। উপস্থিত থাকার অনুরোধ রইল।",
  );
  const [aud, setAud] = useState(1);
  const [channels, setChannels] = useState([true, true, false]);
  const [sent, setSent] = useState(false);

  const parts = Math.max(1, Math.ceil(msg.length / SMS_SEGMENT));
  const count = AUDIENCES[aud][1];

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex flex-[999_1_520px] flex-col gap-5">
        <TextField compact label="শিরোনাম" defaultValue="অভিভাবক সভা — ৭ম শ্রেণি" />
        <div className="flex flex-col gap-2">
          <TextAreaField
            compact
            label="বার্তা"
            rows={4}
            value={msg}
            onChange={(e) => {
              setMsg(e.target.value);
              setSent(false);
            }}
          />
          <div className="flex justify-between text-[13px] text-muted">
            <span>বাংলা SMS: প্রতি ৭০ অক্ষরে ১টি SMS</span>
            <span aria-live="polite">
              {toBn(msg.length)} অক্ষর · {toBn(parts)}টি SMS
            </span>
          </div>
        </div>
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 text-sm font-semibold text-body">কাদের কাছে যাবে</legend>
          <div className="flex flex-wrap gap-2">
            {AUDIENCES.map(([n], i) => (
              <Chip
                key={n}
                selected={i === aud}
                className="text-sm"
                onClick={() => {
                  setAud(i);
                  setSent(false);
                }}
              >
                {n}
              </Chip>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 text-sm font-semibold text-body">মাধ্যম</legend>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((n, i) => (
              <label
                key={n}
                className={cn(
                  "flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold",
                  channels[i] ? "border-brand bg-brand-soft" : "border-line-strong bg-white",
                )}
              >
                <input
                  type="checkbox"
                  checked={channels[i]}
                  onChange={() => {
                    setChannels((c) => c.map((v, k) => (k === i ? !v : v)));
                    setSent(false);
                  }}
                  className="size-[18px] accent-brand"
                />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-canvas px-4 py-3.5">
          <div className="text-[15px]">
            প্রাপক: <b>{toBn(count)} জন</b> · খরচ: <b>{toBn(channels[1] ? count * parts : 0)} SMS</b>
          </div>
          <div className="flex gap-2.5">
            <Button size="sm" variant="outline">পরে পাঠান</Button>
            <Button size="sm" className="px-[22px]" onClick={() => setSent(true)} aria-live="polite">
              {sent ? "পাঠানো হয়েছে ✓" : "এখনই পাঠান"}
            </Button>
          </div>
        </div>
      </Panel>

      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
        <Panel className="flex flex-col gap-3 border-0 bg-ink text-white">
          <div className="text-sm text-on-dark">অভিভাবকের ফোনে যেমন দেখাবে</div>
          <div className="flex gap-3 rounded-2xl bg-white p-3.5 text-ink">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand text-white">
              <Icon name="bell" size={18} />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold">স্মার্ট স্কুল · এখন</div>
              <div className="break-words text-sm leading-[1.55]">{msg}</div>
            </div>
          </div>
        </Panel>
        <Panel className="flex flex-col">
          <h2 className="mb-1 text-lg">সাম্প্রতিক নোটিশ</h2>
          {RECENT.map((n) => (
            <div key={n.title} className="flex items-center gap-3 border-b border-divider py-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{n.title}</div>
                <div className="text-[13px] text-muted">{n.sub}</div>
              </div>
              {n.scheduled ? <Badge tone="brand">নির্ধারিত</Badge> : <Badge tone="success">পাঠানো</Badge>}
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
