"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { SuccessState } from "@/components/ui/SuccessState";
import { UploadBox } from "@/components/ui/UploadBox";
import { CLASS_LABELS } from "@/components/home/data";
import { cn } from "@/lib/cn";

const STEPS = ["শিক্ষার্থীর তথ্য", "অভিভাবকের তথ্য", "ডকুমেন্ট আপলোড", "ফি ও জমা"] as const;
const STEP_NUMBERS = ["১", "২", "৩", "৪"];

const DOCS = [
  { title: "শিক্ষার্থীর ছবি", hint: "JPG/PNG, সর্বোচ্চ ২MB", accept: "image/png,image/jpeg" },
  { title: "জন্ম নিবন্ধন সনদ", hint: "PDF বা ছবি", accept: "application/pdf,image/*" },
  { title: "প্রত্যয়নপত্র", hint: "পূর্ববর্তী স্কুল থেকে", accept: "application/pdf,image/*" },
  { title: "অভিভাবকের NID", hint: "দুই পাশ", accept: "application/pdf,image/*" },
];

const PAYMENT_METHODS = ["বিকাশ", "নগদ", "কার্ড"];

function Stepper({ step, onSelect }: { step: number; onSelect: (i: number) => void }) {
  return (
    <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-[1_1_140px]">
          <button
            type="button"
            onClick={() => onSelect(i)}
            aria-current={i === step ? "step" : undefined}
            className={cn(
              "flex min-h-14 w-full items-center gap-2.5 rounded-[14px] border p-3 text-left font-sans",
              i === step ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-line-strong",
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full font-bold",
                i <= step ? "bg-brand text-white" : "bg-divider text-muted",
              )}
            >
              {i < step ? "✓" : STEP_NUMBERS[i]}
            </span>
            <span className="text-sm font-semibold text-ink">{label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

const grid = "grid grid-cols-1 gap-[18px] sm:grid-cols-2";

export function AdmissionForm() {
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState(0);
  const done = step === STEPS.length;

  return (
    <section className="flex min-w-0 flex-[999_1_600px] flex-col gap-7 rounded-[28px] border border-line bg-white p-6 sm:p-9">
      <div>
        <h1 className="text-[28px] sm:text-4xl">অনলাইন ভর্তি আবেদন — ২০২৭</h1>
        <p className="mb-0 mt-2 text-muted">৪টি ধাপে আবেদন সম্পন্ন করুন। আপনার তথ্য স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।</p>
      </div>

      <Stepper step={step} onSelect={setStep} />

      <form
        className="flex flex-col gap-7"
        onSubmit={(e) => {
          e.preventDefault();
          setStep((s) => Math.min(STEPS.length, s + 1));
        }}
      >
        <div hidden={step !== 0}>
          <div className={grid}>
            <TextField label="শিক্ষার্থীর নাম (বাংলায়)" placeholder="যেমন: রাফি আহমেদ" />
            <TextField label="শিক্ষার্থীর নাম (ইংরেজিতে)" placeholder="Rafi Ahmed" />
            <TextField label="জন্ম তারিখ" placeholder="দিন / মাস / বছর" />
            <TextField label="জন্ম নিবন্ধন নম্বর" placeholder="১৭ ডিজিট" inputMode="numeric" />
            <SelectField
              label="যে শ্রেণিতে ভর্তি হতে চায়"
              defaultValue="৬ষ্ঠ শ্রেণি"
              options={CLASS_LABELS.map((c) => `${c} শ্রেণি`)}
            />
            <SelectField label="লিঙ্গ" options={["নির্বাচন করুন", "ছেলে", "মেয়ে", "অন্যান্য"]} />
            <TextField label="পূর্ববর্তী স্কুল" placeholder="স্কুলের নাম" />
            <SelectField
              label="রক্তের গ্রুপ"
              options={["নির্বাচন করুন", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]}
            />
          </div>
        </div>

        <div hidden={step !== 1}>
          <div className={grid}>
            <TextField label="পিতার নাম" />
            <TextField label="মাতার নাম" />
            <TextField label="অভিভাবকের মোবাইল (অ্যাপ লগইন হবে)" placeholder="০১XXXXXXXXX" inputMode="tel" />
            <TextField label="অভিভাবকের পেশা" />
            <TextField label="বর্তমান ঠিকানা" />
            <SelectField label="স্কুল বাস সেবা চান?" options={["হ্যাঁ", "না"]} />
          </div>
        </div>

        <div hidden={step !== 2}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DOCS.map((d) => (
              <UploadBox key={d.title} {...d} />
            ))}
          </div>
        </div>

        <div hidden={step !== 3}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-canvas p-5">
              <div>
                <div className="text-sm text-muted">আবেদন ফি</div>
                <div className="font-display text-[30px] font-extrabold">৳ [পরিমাণ]</div>
              </div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="পেমেন্ট মাধ্যম">
                {PAYMENT_METHODS.map((m, i) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={i === method}
                    onClick={() => setMethod(i)}
                    className={cn(
                      "rounded-[10px] border bg-white px-4 py-2.5 font-sans font-semibold text-ink",
                      i === method ? "border-brand ring-1 ring-brand" : "border-line-strong",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-[15px] leading-relaxed">
              <input type="checkbox" required={step === 3} className="mt-[3px] size-5 accent-brand" />
              আমি নিশ্চিত করছি যে প্রদত্ত সব তথ্য সঠিক এবং স্কুলের নিয়মাবলি মেনে চলতে সম্মত।
            </label>
          </div>
        </div>

        {done && (
          <SuccessState title="আবেদন জমা হয়েছে!">
            <p className="m-0 leading-[1.7] text-muted">
              আবেদন নম্বর: ADM-২০২৭-০০৪২ · অভিভাবকের মোবাইলে SMS পাঠানো হয়েছে।
              <br />
              ভর্তি পরীক্ষার প্রবেশপত্র এখান থেকেই ডাউনলোড করা যাবে।
            </p>
            <Button className="h-[50px] px-6">প্রবেশপত্র ডাউনলোড</Button>
          </SuccessState>
        )}

        {!done && (
          <div className="flex justify-between gap-3 border-t border-divider pt-6">
            <Button
              variant="outline"
              className="h-[50px] px-6"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              ← আগের ধাপ
            </Button>
            <Button type="submit" className="h-[50px] px-7">
              {step === STEPS.length - 1 ? "আবেদন জমা দিন" : "পরের ধাপ →"}
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}
