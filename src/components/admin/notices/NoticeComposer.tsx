"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Badge, Panel } from "@/components/admin/ui";
import { useSchool } from "@/components/school/SchoolProvider";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { deleteNotice, publishNotice, togglePin, type NoticeFormState } from "@/lib/actions/notices";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import type { Audience } from "@/lib/data/notices";

const CHANNELS = [
  { key: "website", label: "ওয়েবসাইট নোটিশ বোর্ড", available: true },
  { key: "app", label: "অভিভাবক অ্যাপ", available: true },
  { key: "sms", label: "SMS", available: false },
];

export type RecentNotice = { id: string; title: string; sub: string; scheduled: boolean; pinned: boolean };

export function NoticeComposer({ audiences, recent }: { audiences: Audience[]; recent: RecentNotice[] }) {
  const school = useSchool();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<NoticeFormState, FormData>(publishNotice, {});
  const [msg, setMsg] = useState("");
  const [aud, setAud] = useState("guardians");
  const [channels, setChannels] = useState<Record<string, boolean>>({ website: true, app: true });
  const [later, setLater] = useState(false);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setMsg("");
      setLater(false);
    }
  }, [state.at, state.ok]);

  const count = audiences.find((a) => a.key === aud)?.count ?? 0;

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex-[999_1_520px]">
        <form ref={formRef} action={action} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <TextField compact label="শিরোনাম *" name="title" required placeholder="যেমন: অভিভাবক সভা — ৭ম শ্রেণি" />
            <TextField compact label="ধরন" name="category" placeholder="যেমন: সভা, ছুটি, পরীক্ষা" />
          </div>
          <TextAreaField compact label="বার্তা" name="body" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} />

          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="mb-2.5 text-sm font-semibold text-body">কাদের জন্য</legend>
            <input type="hidden" name="audience" value={aud} />
            <div className="flex flex-wrap gap-2">
              {audiences.map((a) => (
                <Chip key={a.key} selected={a.key === aud} className="text-sm" onClick={() => setAud(a.key)}>
                  {a.label} ({toBn(a.count)})
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="mb-2.5 text-sm font-semibold text-body">মাধ্যম</legend>
            <div className="flex flex-wrap gap-2">
              {CHANNELS.map((c) => (
                <label
                  key={c.key}
                  title={c.available ? undefined : "SMS পাঠানোর সংযোগ এখনো চালু হয়নি"}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold",
                    !c.available ? "cursor-not-allowed border-line bg-canvas text-muted" : channels[c.key] ? "cursor-pointer border-brand bg-brand-soft" : "cursor-pointer border-line-strong bg-white",
                  )}
                >
                  <input
                    type="checkbox"
                    name="channels"
                    value={c.key}
                    disabled={!c.available}
                    checked={c.available && !!channels[c.key]}
                    onChange={() => setChannels((v) => ({ ...v, [c.key]: !v[c.key] }))}
                    className="size-[18px] accent-brand"
                  />
                  {c.label}
                  {!c.available && <span className="font-normal">(সংযোগ নেই)</span>}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 rounded-[14px] bg-canvas px-4 py-3.5">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="mode" value="later" checked={later} onChange={(e) => setLater(e.target.checked)} className="size-[18px] accent-brand" />
              পরে প্রকাশ করুন
            </label>
            {later && <TextField compact label="প্রকাশের সময়" name="scheduleAt" type="datetime-local" required />}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[15px]">
                প্রাপক: <b>{toBn(count)} জন</b>
              </div>
              <Button type="submit" size="sm" className="px-[22px]" disabled={pending}>
                {pending ? "প্রকাশ হচ্ছে…" : later ? "নির্ধারণ করুন" : "এখনই প্রকাশ করুন"}
              </Button>
            </div>
          </div>
          {state.error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
              {state.error}
            </p>
          )}
          {state.ok && !pending && (
            <p role="status" className="rounded-xl bg-success-soft px-3.5 py-2.5 text-sm font-semibold text-[#166534]">
              {state.ok}
            </p>
          )}
        </form>
      </Panel>

      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
        <Panel className="flex flex-col gap-3 border-0 bg-ink text-white">
          <div className="text-sm text-on-dark">অভিভাবকের ফোনে যেমন দেখাবে</div>
          <div className="flex gap-3 rounded-2xl bg-white p-3.5 text-ink">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand text-white">
              <Icon name="bell" size={18} />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold">{school.name} · এখন</div>
              <div className="break-words text-sm leading-[1.55]">{msg || "বার্তা লিখলে এখানে দেখাবে"}</div>
            </div>
          </div>
        </Panel>
        <Panel className="flex flex-col">
          <h2 className="mb-1 text-lg">সাম্প্রতিক নোটিশ</h2>
          {recent.length === 0 && <p className="py-3 text-muted">এখনো কোনো নোটিশ নেই।</p>}
          {recent.map((n) => (
            <div key={n.id} className="flex items-center gap-3 border-b border-divider py-3 last:border-0">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">
                  {n.pinned && <span title="উপরে রাখা">📌 </span>}
                  {n.title}
                </div>
                <div className="text-[13px] text-muted">{n.sub}</div>
                <div className="mt-1 flex gap-3 text-[13px] font-semibold">
                  <form action={togglePin.bind(null, n.id)}>
                    <button type="submit" className="text-brand-strong hover:text-brand-deep">
                      {n.pinned ? "উপরে রাখা বন্ধ" : "উপরে রাখুন"}
                    </button>
                  </form>
                  <form
                    action={deleteNotice.bind(null, n.id)}
                    onSubmit={(e) => {
                      if (!confirm(`"${n.title}" নোটিশটি মুছবেন?`)) e.preventDefault();
                    }}
                  >
                    <button type="submit" className="text-[#B91C1C]">
                      মুছুন
                    </button>
                  </form>
                </div>
              </div>
              {n.scheduled ? <Badge tone="brand">নির্ধারিত</Badge> : <Badge tone="success">প্রকাশিত</Badge>}
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
