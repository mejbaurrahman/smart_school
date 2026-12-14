"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { SuccessState } from "@/components/ui/SuccessState";
import { selectCls } from "@/components/admin/form";
import { submitAdmission, type AdmissionState } from "@/lib/actions/admissions";
import { CLASS_LABELS } from "@/components/home/data";
import { cn } from "@/lib/cn";

const STEPS = ["শিক্ষার্থীর তথ্য", "অভিভাবকের তথ্য", "প্রয়োজনীয় কাগজ", "ফি ও জমা"] as const;
const STEP_NUMBERS = ["১", "২", "৩", "৪"];

const DOCS = [
  { title: "শিক্ষার্থীর ছবি", hint: "JPG/PNG, সর্বোচ্চ ২MB", accept: "image/png,image/jpeg" },
  { title: "জন্ম নিবন্ধন সনদ", hint: "PDF বা ছবি", accept: "application/pdf,image/*" },
  { title: "প্রত্যয়নপত্র", hint: "পূর্ববর্তী স্কুল থেকে", accept: "application/pdf,image/*" },
  { title: "অভিভাবকের NID", hint: "দুই পাশ", accept: "application/pdf,image/*" },
];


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

export function AdmissionForm({ fee, feeNote, session, open }: { fee: string; feeNote: string; session: string; open: boolean }) {
  const [step, setStep] = useState(0);
  const [state, action, pending] = useActionState<AdmissionState, FormData>(submitAdmission, {});
  const done = !!state.applicationNo;
  const last = STEPS.length - 1;

  return (
    <section className="flex min-w-0 flex-[999_1_600px] flex-col gap-7 rounded-[28px] border border-line bg-white p-6 sm:p-9">
      <div>
        <h1 className="text-[28px] sm:text-4xl">অনলাইন ভর্তি আবেদন — {session}</h1>
        <p className="mb-0 mt-2 text-muted">৪টি ধাপে আবেদন সম্পন্ন করুন।</p>
      </div>

      {!open ? (
        <p className="m-0 rounded-2xl bg-warn-soft p-5 text-warn-ink">এখন অনলাইনে ভর্তির আবেদন বন্ধ আছে। বিস্তারিত জানতে স্কুল অফিসে যোগাযোগ করুন।</p>
      ) : done ? (
        <SuccessState title="আবেদন জমা হয়েছে!">
          <p className="m-0 leading-[1.7] text-muted">
            আবেদন নম্বর: <b className="text-ink">{state.applicationNo}</b>
            <br />
            নম্বরটি লিখে রাখুন। ভর্তি নিশ্চিত হলে স্কুল থেকে অভিভাবকের মোবাইলে যোগাযোগ করা হবে।
          </p>
        </SuccessState>
      ) : (
        <>
          <Stepper step={step} onSelect={setStep} />
          <form
            action={action}
            onSubmit={(e) => {
              if (step < last) {
                e.preventDefault();
                setStep((s) => s + 1);
              }
            }}
            className="flex flex-col gap-7"
          >
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <div hidden={step !== 0}>
              <div className={grid}>
                <TextField label="শিক্ষার্থীর নাম (বাংলায়) *" name="studentName" placeholder="যেমন: রাফি আহমেদ" required={step === 0} />
                <TextField label="শিক্ষার্থীর নাম (ইংরেজিতে)" name="nameEn" placeholder="Rafi Ahmed" />
                <TextField label="জন্ম তারিখ" name="dateOfBirth" type="date" />
                <TextField label="জন্ম নিবন্ধন নম্বর" name="birthRegNo" placeholder="১৭ ডিজিট" inputMode="numeric" />
                <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
                  যে শ্রেণিতে ভর্তি হতে চায় *
                  <select name="classLevel" defaultValue="6" className={selectCls}>
                    {CLASS_LABELS.map((c, i) => (
                      <option key={c} value={i + 1}>
                        {c} শ্রেণি
                      </option>
                    ))}
                  </select>
                </label>
                <SelectField label="লিঙ্গ" name="gender" options={["", "ছেলে", "মেয়ে", "অন্যান্য"]} />
                <TextField label="পূর্ববর্তী স্কুল" name="previousSchool" placeholder="স্কুলের নাম" />
                <SelectField label="রক্তের গ্রুপ" name="bloodGroup" options={["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]} />
              </div>
            </div>

            <div hidden={step !== 1}>
              <div className={grid}>
                <TextField label="পিতার নাম" name="fatherName" />
                <TextField label="মাতার নাম" name="motherName" />
                <TextField label="অভিভাবকের মোবাইল (অ্যাপ লগইন হবে) *" name="guardianPhone" placeholder="০১XXXXXXXXX" inputMode="tel" required={step === 1} />
                <TextField label="অভিভাবকের পেশা" name="occupation" />
                <TextField label="বর্তমান ঠিকানা" name="address" />
                <SelectField label="স্কুল বাস সেবা চান?" name="bus" options={["না", "হ্যাঁ"]} />
              </div>
            </div>

            <div hidden={step !== 2}>
              <div className="flex flex-col gap-3 rounded-2xl bg-canvas p-5 text-[15px] leading-[1.8]">
                <b>ভর্তির দিন মূল কাগজপত্র সাথে আনুন:</b>
                <ul className="m-0 list-disc pl-5">
                  {DOCS.map((d) => (
                    <li key={d.title}>
                      {d.title} <span className="text-muted">({d.hint})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div hidden={step !== 3}>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 rounded-2xl bg-canvas p-5">
                  <div>
                    <div className="text-sm text-muted">আবেদন ফি</div>
                    <div className="font-display text-[30px] font-extrabold">৳ {fee}</div>
                  </div>
                  <p className="m-0 text-[15px] text-body">{feeNote}</p>
                  <TextField compact label="বিকাশ / নগদ ট্রানজেকশন আইডি (দিয়ে থাকলে)" name="trxId" />
                </div>
                <label className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                  <input type="checkbox" required={step === 3} className="mt-[3px] size-5 accent-brand" />
                  আমি নিশ্চিত করছি যে প্রদত্ত সব তথ্য সঠিক এবং স্কুলের নিয়মাবলি মেনে চলতে সম্মত।
                </label>
              </div>
            </div>

            {state.error && (
              <p role="alert" className="m-0 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
                {state.error}
              </p>
            )}
            <div className="flex justify-between gap-3 border-t border-divider pt-6">
              <Button variant="outline" className="h-[50px] px-6" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                ← আগের ধাপ
              </Button>
              <Button type="submit" className="h-[50px] px-7" disabled={pending}>
                {step === last ? (pending ? "জমা হচ্ছে…" : "আবেদন জমা দিন") : "পরের ধাপ →"}
              </Button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
