"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { cn } from "@/lib/cn";
import { formatTaka, toBn } from "@/lib/bn";

const DUES = [
  { name: "ডিসেম্বর মাসের বেতন", amount: 1500, note: "শেষ তারিখ ১৫ ডিসেম্বর", urgent: false },
  { name: "বার্ষিক পরীক্ষা ফি", amount: 600, note: "এডমিট কার্ডের জন্য আবশ্যক", urgent: true },
  { name: "ICT ল্যাব ফি", amount: 200, note: "শেষ তারিখ ২০ ডিসেম্বর", urgent: false },
  { name: "জানুয়ারি ২০২৭ বেতন (অগ্রিম)", amount: 1500, note: "ঐচ্ছিক", urgent: false },
];

const METHODS = [
  { name: "বিকাশ", dot: "#E2136E" },
  { name: "নগদ", dot: "#F7941D" },
  { name: "রকেট", dot: "#8C3494" },
  { name: "ভিসা/মাস্টার", dot: "#1A1F71" },
  { name: "ব্যাংক", dot: "#0F766E" },
];

export function FeePayment() {
  const [found, setFound] = useState(true);
  const [selected, setSelected] = useState([true, true, true, false]);
  const [method, setMethod] = useState(0);
  const [paid, setPaid] = useState(false);

  const total = DUES.reduce((sum, d, i) => sum + (selected[i] ? d.amount : 0), 0);
  const count = selected.filter(Boolean).length;

  return (
    <>
      <Card className="flex flex-[999_1_560px] flex-col gap-[22px]">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setFound(true);
          }}
        >
          <TextField label="শিক্ষার্থী আইডি" defaultValue="SS-২০২২-০৪১৮" className="flex-[1_1_260px]" />
          <TextField label="অভিভাবকের মোবাইল" defaultValue="০১৭১৫-XXXXXX" inputMode="tel" className="flex-[1_1_200px]" />
          <Button type="submit" variant="dark" className="h-[50px] px-[22px]">
            বকেয়া দেখুন
          </Button>
        </form>

        {found && (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3.5 rounded-2xl bg-canvas px-4 py-3.5">
              <PictureSlot label="ছবি" className="size-[52px] rounded-[14px] text-[11px]" />
              <div>
                <div className="text-[17px] font-bold">রাফি আহমেদ</div>
                <div className="text-sm text-muted">৭ম শ্রেণি · শাখা ক · রোল ১২</div>
              </div>
            </div>

            <fieldset className="m-0 border-0 p-0">
              <legend className="sr-only">যে খাতগুলো পরিশোধ করবেন</legend>
              {DUES.map((d, i) => (
                <label
                  key={d.name}
                  className="flex cursor-pointer items-center gap-3 border-b border-divider px-1 py-3.5 text-base"
                >
                  <input
                    type="checkbox"
                    checked={selected[i]}
                    onChange={() => {
                      setSelected((s) => s.map((v, k) => (k === i ? !v : v)));
                      setPaid(false);
                    }}
                    className="size-[22px] shrink-0 accent-brand"
                  />
                  <span className="flex-1">
                    <span className="block font-semibold">{d.name}</span>
                    <span className={cn("block text-[13px]", d.urgent ? "text-[#B91C1C]" : "text-muted")}>
                      {d.note}
                    </span>
                  </span>
                  <b>{formatTaka(d.amount)}</b>
                </label>
              ))}
            </fieldset>

            <div className="text-sm font-semibold text-body" id="method-label">
              পেমেন্ট মাধ্যম
            </div>
            <div
              role="radiogroup"
              aria-labelledby="method-label"
              className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2.5"
            >
              {METHODS.map((m, i) => (
                <button
                  key={m.name}
                  type="button"
                  role="radio"
                  aria-checked={i === method}
                  onClick={() => {
                    setMethod(i);
                    setPaid(false);
                  }}
                  className={cn(
                    "flex h-[58px] items-center justify-center gap-2 rounded-[14px] border-2 bg-white font-sans text-[15px] font-bold text-ink",
                    i === method ? "border-brand" : "border-line hover:border-line-strong",
                  )}
                >
                  <span className="size-3 rounded-full" style={{ background: m.dot }} />
                  {m.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
        <Card className="flex flex-col gap-3.5 border-0 bg-brand text-white">
          <div className="text-on-brand">সর্বমোট পরিশোধ</div>
          <div className="font-display text-[44px] font-extrabold leading-none" aria-live="polite">
            {formatTaka(total)}
          </div>
          <div className="text-sm text-on-brand">
            {toBn(count)}টি খাত · {METHODS[method].name}
          </div>
          {paid ? (
            <div role="status" className="rounded-[14px] bg-white p-3.5 font-semibold leading-relaxed text-[#166534]">
              পেমেন্ট সফল! রসিদ নম্বর SS-R-২০২৬-৮৮১২ · অভিভাবকের মোবাইলে SMS গেছে।
            </div>
          ) : (
            <Button
              variant="accent"
              className="h-[54px] w-full rounded-[14px] text-[17px]"
              disabled={count === 0}
              onClick={() => setPaid(true)}
            >
              পরিশোধ করুন
            </Button>
          )}
        </Card>
        <div className="rounded-[20px] bg-warn-soft px-5 py-[18px] text-[15px] leading-[1.7] text-warn-ink">
          <b>বিলম্ব ফি:</b> প্রতি মাসের ১৫ তারিখের পর বেতন দিলে [পরিমাণ] টাকা বিলম্ব ফি যোগ হবে।
        </div>
        <div className="rounded-[20px] border border-line bg-white px-5 py-[18px] text-[15px] leading-[1.7] text-body">
          পেমেন্ট নিরাপদ গেটওয়ের মাধ্যমে হয়। স্কুল আপনার কার্ড বা পিন নম্বর কখনো সংরক্ষণ করে না।
        </div>
      </aside>
    </>
  );
}
