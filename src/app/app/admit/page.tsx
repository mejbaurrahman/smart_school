import type { Metadata } from "next";
import Link from "next/link";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { NoChild } from "@/components/parent/NoChild";
import { PrintButton } from "@/components/ui/PrintButton";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { bnTime } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { bnDate, todayISO } from "@/lib/dates";
import { admitData, currentExam } from "@/lib/data/exams";
import { guardianContext } from "@/lib/data/guardian";

export const metadata: Metadata = { title: "পরীক্ষা ও এডমিট কার্ড" };

export default async function AdmitPage() {
  const { child } = await guardianContext("/app/admit");
  const exam = child ? await currentExam() : null;
  const data = exam ? await admitData(exam) : null;
  const me = data?.students.find((s) => s.id === child?.id) ?? null;
  const routine = child && data ? data.schedule.filter((s) => child.classLevel >= s.classFrom && child.classLevel <= s.classTo) : [];
  const today = todayISO();
  const nextIdx = routine.findIndex((r) => r.day >= today);

  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/app" title="পরীক্ষা ও এডমিট কার্ড" sub={child?.name} />
      {!child ? (
        <NoChild />
      ) : !exam || routine.length === 0 ? (
        <p className="rounded-[20px] bg-white px-4 py-4 text-[15px] text-muted">এই মুহূর্তে কোনো পরীক্ষার রুটিন প্রকাশ হয়নি।</p>
      ) : (
        <>
          {!exam.admitPublished ? (
            <p className="rounded-2xl bg-canvas px-3.5 py-3 text-[13px] leading-relaxed text-muted">{exam.name}-এর প্রবেশপত্র এখনো প্রকাশ হয়নি। প্রকাশ হলে এখানে দেখা যাবে।</p>
          ) : me?.blocked ? (
            <p className="rounded-2xl bg-warn-soft px-3.5 py-3 text-[13px] leading-relaxed text-warn-ink">
              ফি বকেয়া থাকায় প্রবেশপত্র আটকে আছে।{" "}
              <Link href="/app/fee" className="font-bold text-[#92400E] hover:text-warn-ink">
                এখনই ফি পরিশোধ করুন →
              </Link>
            </p>
          ) : me ? (
            <section aria-label="প্রবেশপত্র" className="print-area overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(16,25,53,.08)]">
              <div className="flex items-center justify-between bg-brand px-4 py-3.5 text-white">
                <div>
                  <h2 className="text-lg font-extrabold">প্রবেশপত্র</h2>
                  <div className="text-xs text-on-brand">
                    {exam.name} {toBn(exam.year)}
                  </div>
                </div>
                <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-[#166534]">প্রস্তুত</span>
              </div>
              <div className="flex gap-3.5 px-4 py-3.5">
                <PictureSlot label="ছবি" className="h-[88px] w-[72px] rounded-xl text-[11px] font-normal" />
                <dl className="grid flex-1 grid-cols-2 gap-x-2.5 gap-y-1.5 text-[13px]">
                  <div className="col-span-2">
                    <dt className="text-muted">নাম</dt>
                    <dd className="text-[15px] font-bold">{me.name}</dd>
                  </div>
                  {[
                    { k: "শ্রেণি", v: `${CLASS_LABELS[me.classLevel - 1]} (${me.section})` },
                    { k: "রোল", v: me.roll != null ? toBn(me.roll) : "—" },
                    { k: "কক্ষ", v: me.seat?.room ?? "পরে জানানো হবে" },
                    { k: "বেঞ্চ", v: me.seat ? toBn(me.seat.bench) : "—" },
                  ].map((i) => (
                    <div key={i.k}>
                      <dt className="text-muted">{i.k}</dt>
                      <dd className="font-bold">{i.v}</dd>
                    </div>
                  ))}
                  <div className="col-span-2">
                    <dt className="text-muted">প্রবেশপত্র নম্বর</dt>
                    <dd className="font-mono font-bold">{me.admitNo}</dd>
                  </div>
                </dl>
              </div>
              <div className="px-4 pb-4 print:hidden">
                <PrintButton label="প্রিন্ট / PDF" className="w-full" />
              </div>
            </section>
          ) : null}

          <section className="flex flex-col gap-0.5 rounded-[20px] bg-white px-4 py-3.5">
            <h2 className="mb-1.5 text-base font-bold">পরীক্ষার রুটিন</h2>
            <ol>
              {routine.map((r, i) => (
                <li key={r.id} className={cn("flex items-center gap-3 border-b border-divider py-2 last:border-0", r.day < today && "opacity-50")}>
                  <span className={cn("w-[60px] rounded-[10px] py-1 text-center text-[13px] font-bold", i === nextIdx ? "bg-brand-soft text-[#3730A3]" : "bg-canvas")}>
                    {bnDate(r.day, false)}
                  </span>
                  <span className="flex-1 font-semibold">{r.subject}</span>
                  <span className="text-[13px] text-muted">
                    {bnTime(r.startTime)}–{bnTime(r.endTime)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </ScreenBody>
  );
}
