"use client";

import { useActionState, useState } from "react";
import { selectCls } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { SuccessState } from "@/components/ui/SuccessState";
import { submitComplaint, trackComplaint, type ComplaintFormState, type TrackState } from "@/lib/actions/complaints";
import { cn } from "@/lib/cn";
import { bnDate } from "@/lib/dates";
import { COMPLAINT_RULES, type ComplaintTarget } from "./rules";

const TARGETS = Object.keys(COMPLAINT_RULES) as ComplaintTarget[];

export function ComplaintForm({ teachers }: { teachers: { id: string; name: string; subject: string | null }[] }) {
  const [target, setTarget] = useState<ComplaintTarget>("teacher");
  const [state, action, pending] = useActionState<ComplaintFormState, FormData>(submitComplaint, {});
  const [track, trackAction, tracking] = useActionState<TrackState, FormData>(trackComplaint, {});
  const [again, setAgain] = useState<string | null>(null);
  const rule = COMPLAINT_RULES[target];
  const done = state.trackingNo && state.trackingNo !== again;

  return (
    <>
      <Card className="flex flex-[999_1_600px] flex-col gap-[22px]">
        {done ? (
          <SuccessState title="অভিযোগ গোপনে জমা হয়েছে">
            <p className="m-0 leading-[1.7] text-muted">
              ট্র্যাকিং নম্বর: <b className="text-ink">{state.trackingNo}</b>
              <br />
              এই নম্বরটি লিখে রাখুন — এটি দিয়ে অভিযোগের অগ্রগতি দেখতে পারবেন। দেখতে পারবেন: {state.who}।
            </p>
            <Button variant="outline" onClick={() => setAgain(state.trackingNo!)}>
              আরেকটি অভিযোগ
            </Button>
          </SuccessState>
        ) : (
          <form action={action} className="flex flex-col gap-[22px]">
            <input type="hidden" name="target" value={target} />
            {/* Left empty by people; bots fill it in. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <SelectField label="আপনি কে?" name="submittedBy" options={["অভিভাবক", "শিক্ষার্থী", "শিক্ষক", "অন্যান্য"]} />
            <div className="flex flex-col gap-2.5">
              <span id="target-label" className="text-sm font-semibold text-body">
                অভিযোগ কার বিরুদ্ধে?
              </span>
              <div role="radiogroup" aria-labelledby="target-label" className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
                {TARGETS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={k === target}
                    onClick={() => setTarget(k)}
                    className={cn(
                      "min-h-[72px] rounded-2xl border-2 p-3 font-sans text-[15px] font-bold text-ink",
                      k === target ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-line-strong",
                    )}
                  >
                    {COMPLAINT_RULES[k].label}
                  </button>
                ))}
              </div>
            </div>
            {target === "teacher" && (
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
                {rule.personLabel}
                <select name="aboutStaffId" required defaultValue="" className={selectCls}>
                  <option value="" disabled>
                    {rule.personHint}
                  </option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                      {t.subject ? ` — ${t.subject}` : ""}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(target === "student" || target === "other") && (
              <TextField key={target} label={rule.personLabel} name="aboutName" placeholder={target === "student" ? "যেমন: রাফি আহমেদ, ৭ম শ্রেণি" : rule.personHint} required={target === "student"} />
            )}
            <TextField label="অভিযোগের বিষয়" name="subject" placeholder="সংক্ষেপে লিখুন" maxLength={200} required />
            <TextAreaField label="বিস্তারিত বিবরণ" name="body" rows={5} placeholder="কী ঘটেছে, কবে, কোথায় — যতটা সম্ভব বিস্তারিত লিখুন" required />
            <TextField label="যোগাযোগের মোবাইল (ঐচ্ছিক — নাম প্রকাশ হবে না)" name="contact" type="tel" placeholder="০১XXXXXXXXX" />
            <p className="m-0 text-[13px] text-muted">ছবি বা কাগজপত্র থাকলে ট্র্যাকিং নম্বরসহ স্কুল অফিসে সিলগালা খামে জমা দিন।</p>
            {state.error && (
              <p role="alert" className="m-0 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
                {state.error}
              </p>
            )}
            <Button type="submit" disabled={pending} className="h-[54px] rounded-[14px] text-base font-bold">
              {pending ? "জমা হচ্ছে…" : "অভিযোগ জমা দিন"}
            </Button>
          </form>
        )}
      </Card>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
        <Card className="flex flex-col gap-3.5 border-0 bg-ink text-white">
          <div className="flex items-center gap-2.5">
            <Icon name="lock" size={22} className="text-accent" />
            <b className="text-[17px]">এই অভিযোগ দেখতে পারবেন</b>
          </div>
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0" aria-live="polite">
            {rule.viewers.map((v) => (
              <li key={v} className="flex items-center gap-2.5 rounded-xl bg-white/[.08] px-3 py-2.5">
                <span className="size-2 rounded-full bg-[#4ADE80]" />
                {v}
              </li>
            ))}
          </ul>
          <div className="border-t border-dark-line pt-3 text-sm leading-relaxed text-on-dark">
            <b className="text-[#FCA5A5]">দেখতে পারবেন না:</b> {rule.hidden}
          </div>
        </Card>
        <form action={trackAction} className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white px-5 py-[18px]">
          <b>অভিযোগের অগ্রগতি দেখুন</b>
          <div className="flex gap-2">
            <input
              name="trackingNo"
              aria-label="ট্র্যাকিং নম্বর"
              placeholder="CMP-২০২৬-XXXX"
              required
              className="h-[46px] min-w-0 flex-1 rounded-xl border border-line-strong px-3 font-sans text-[15px] outline-none focus:border-brand"
            />
            <Button type="submit" variant="dark" className="min-h-[46px] px-4" disabled={tracking}>
              খুঁজুন
            </Button>
          </div>
          <div aria-live="polite">
            {track.error && <p className="m-0 text-sm font-semibold text-[#B91C1C]">{track.error}</p>}
            {track.status && (
              <div className="flex flex-col gap-1 text-sm">
                <div>
                  অবস্থা: <b>{track.status}</b>
                </div>
                <div className="text-muted">জমা: {bnDate(new Date(track.submitted!))}</div>
                {track.updates?.map((u, i) => (
                  <div key={i} className="text-muted">
                    {bnDate(new Date(u.at))}: {u.status}
                  </div>
                ))}
                {track.updates?.length === 0 && <div className="text-muted">এখনো কোনো হালনাগাদ নেই।</div>}
              </div>
            )}
          </div>
        </form>
      </aside>
    </>
  );
}
