"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { SuccessState } from "@/components/ui/SuccessState";
import { UploadBox } from "@/components/ui/UploadBox";
import { cn } from "@/lib/cn";
import { COMPLAINT_RULES, type ComplaintTarget } from "./rules";

const TARGETS = Object.keys(COMPLAINT_RULES) as ComplaintTarget[];

export function ComplaintForm() {
  const [target, setTarget] = useState<ComplaintTarget>("teacher");
  const [done, setDone] = useState(false);
  const rule = COMPLAINT_RULES[target];

  return (
    <>
      <Card className="flex flex-[999_1_600px] flex-col gap-[22px]">
        {done ? (
          <SuccessState title="অভিযোগ গোপনে জমা হয়েছে">
            <p className="m-0 leading-[1.7] text-muted">
              ট্র্যাকিং নম্বর: <b className="text-ink">CMP-২০২৬-০১৩৭</b>
              <br />
              এই নম্বর দিয়ে অভিযোগের অগ্রগতি দেখতে পারবেন। দেখতে পারবেন: {rule.who}।
            </p>
            <Button variant="outline" onClick={() => setDone(false)}>
              আরেকটি অভিযোগ
            </Button>
          </SuccessState>
        ) : (
          <form
            className="flex flex-col gap-[22px]"
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
          >
            <SelectField label="আপনি কে?" options={["অভিভাবক", "শিক্ষার্থী", "শিক্ষক", "অন্যান্য"]} />
            <div className="flex flex-col gap-2.5">
              <span id="target-label" className="text-sm font-semibold text-body">
                অভিযোগ কার বিরুদ্ধে?
              </span>
              <div
                role="radiogroup"
                aria-labelledby="target-label"
                className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5"
              >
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
            <SelectField key={target} label={rule.personLabel} options={[rule.personHint]} />
            <TextField label="অভিযোগের বিষয়" placeholder="সংক্ষেপে লিখুন" required />
            <TextAreaField
              label="বিস্তারিত বিবরণ"
              rows={5}
              placeholder="কী ঘটেছে, কবে, কোথায় — যতটা সম্ভব বিস্তারিত লিখুন"
              required
            />
            <UploadBox
              title="প্রমাণ যুক্ত করুন (ঐচ্ছিক)"
              hint="ছবি, অডিও বা PDF · সর্বোচ্চ ১০MB"
              accept="image/*,audio/*,application/pdf"
            />
            <Button type="submit" className="h-[54px] rounded-[14px] text-base font-bold">
              অভিযোগ জমা দিন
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
        <form
          className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white px-5 py-[18px]"
          onSubmit={(e) => e.preventDefault()}
        >
          <b>অভিযোগের অগ্রগতি দেখুন</b>
          <div className="flex gap-2">
            <input
              aria-label="ট্র্যাকিং নম্বর"
              placeholder="CMP-২০২৬-XXXX"
              className="h-[46px] min-w-0 flex-1 rounded-xl border border-line-strong px-3 font-sans text-[15px] outline-none focus:border-brand"
            />
            <Button type="submit" variant="dark" className="min-h-[46px] px-4">
              খুঁজুন
            </Button>
          </div>
        </form>
      </aside>
    </>
  );
}
