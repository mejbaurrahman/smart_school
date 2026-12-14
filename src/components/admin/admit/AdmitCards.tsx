import Link from "next/link";
import { Badge, Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { SwitchTrack } from "@/components/ui/Switch";
import type { PublicSchool } from "@/lib/school-types";
import { bnTime } from "@/lib/academic";
import { setExamFlag } from "@/lib/actions/exams";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { bnDate } from "@/lib/dates";
import type { AdmitStudent, Exam } from "@/lib/data/exams";
import { joinParts } from "@/lib/text";

type Sched = { id: string; day: string; subject: string; classFrom: number; classTo: number; startTime: string; endTime: string };

/** The printable admit card itself. Shared by the admin screen and the parent app. */
export function AdmitCard({ school, exam, student, schedule }: { school: PublicSchool; exam: Exam; student: AdmitStudent; schedule: Sched[] }) {
  const mine = schedule.filter((r) => student.classLevel >= r.classFrom && student.classLevel <= r.classTo);
  return (
    <article
      id="admit"
      aria-label="প্রবেশপত্র"
      className="print-area relative box-border flex w-full max-w-[640px] flex-col gap-[18px] rounded-2xl border-t-8 border-brand bg-white p-7 shadow-[0_16px_40px_rgba(16,25,53,.14)] print:shadow-none"
    >
      {student.blocked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/80">
          <span className="rounded-xl bg-[#FEE2E2] px-4 py-2.5 font-semibold text-[#991B1B]">ফি বকেয়া — প্রবেশপত্র আটকে আছে</span>
        </div>
      )}
      <header className="flex items-center gap-3.5 border-b-2 border-ink pb-3.5">
        <span className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-brand text-white">
          <Icon name="graduation" size={28} />
        </span>
        <div className="flex-1">
          <div className="font-display text-2xl font-extrabold">{school.name}</div>
          <div className="text-[13px] text-muted">{joinParts([school.address, school.eiin && `EIIN: ${school.eiin}`])}</div>
        </div>
        <div className="text-right">
          <div className="font-display text-xl font-extrabold text-brand">প্রবেশপত্র</div>
          <div className="text-[13px]">
            {exam.name} {toBn(exam.year)}
          </div>
        </div>
      </header>
      <div className="flex flex-wrap gap-5">
        <PictureSlot label="শিক্ষার্থীর ছবি" className="h-[132px] w-[110px] rounded-xl text-xs" />
        <dl className="m-0 grid flex-[1_1_240px] grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          {[
            ["নাম", student.name],
            ["শিক্ষার্থী আইডি", student.studentCode],
            ["শ্রেণি ও শাখা", `${CLASS_LABELS[student.classLevel - 1]} (${student.section})`],
            ["রোল", student.roll === null ? "—" : toBn(student.roll)],
            ["পরীক্ষার কক্ষ", student.seat ? `${student.seat.room} · বেঞ্চ ${toBn(student.seat.bench)}` : "পরে জানানো হবে"],
            ["প্রবেশপত্র নম্বর", student.admitNo],
          ].map(([k, v], i) => (
            <div key={k}>
              <dt className="text-muted">{k}</dt>
              <dd className={cn("m-0 font-bold", i === 0 && "text-base")}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-wrap items-end gap-5">
        <div className="min-w-0 flex-[1_1_280px]">
          <div className="mb-1 text-sm font-bold">পরীক্ষার সময়সূচি</div>
          {mine.map((r) => (
            <div key={r.id} className="flex justify-between gap-2 border-b border-dashed border-line-strong py-1.5 text-[13px]">
              <span>{bnDate(r.day, false)}</span>
              <b>{r.subject}</b>
              <span className="text-muted">{bnTime(r.startTime)}</span>
            </div>
          ))}
          {mine.length === 0 && <div className="text-[13px] text-muted">সময়সূচি এখনো দেওয়া হয়নি।</div>}
        </div>
        <ul className="m-0 flex-[1_1_200px] list-none p-0 text-xs leading-relaxed text-muted">
          <li>• পরীক্ষা শুরুর ৩০ মিনিট আগে উপস্থিত থাকতে হবে।</li>
          <li>• মোবাইল ফোন নিয়ে প্রবেশ নিষেধ।</li>
          <li>• প্রবেশপত্র ছাড়া পরীক্ষা দেওয়া যাবে না।</li>
        </ul>
      </div>
      <footer className="flex justify-between gap-5 pt-6 text-[13px] text-muted">
        <div className="w-40 border-t border-ink pt-1.5 text-center">শ্রেণি শিক্ষক</div>
        <div className="w-40 border-t border-ink pt-1.5 text-center">প্রধান শিক্ষক</div>
      </footer>
    </article>
  );
}

export function AdmitCards({
  school,
  exam,
  students,
  selected,
  schedule,
  cls,
  section,
  sections,
}: {
  school: PublicSchool;
  exam: Exam;
  students: AdmitStudent[];
  selected: AdmitStudent | null;
  schedule: Sched[];
  cls: number;
  section: string;
  sections: string[];
}) {
  const base = `/admin/admit-cards?exam=${exam.id}&class=${cls}&section=${encodeURIComponent(section)}`;
  return (
    <div className="flex flex-wrap items-start gap-5">
      <Panel className="flex flex-[1_1_340px] flex-col gap-4 print:hidden">
        <form className="flex flex-wrap items-end gap-2.5">
          <input type="hidden" name="exam" value={exam.id} />
          <label className="flex flex-[1_1_120px] flex-col gap-1.5 text-sm font-semibold text-body">
            শ্রেণি
            <select name="class" defaultValue={cls} className="min-h-[42px] rounded-xl border border-line-strong bg-white px-3 font-normal">
              {CLASS_LABELS.map((l, i) => (
                <option key={l} value={i + 1}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-[1_1_100px] flex-col gap-1.5 text-sm font-semibold text-body">
            শাখা
            <select name="section" defaultValue={section} className="min-h-[42px] rounded-xl border border-line-strong bg-white px-3 font-normal">
              {(sections.length ? sections : ["ক"]).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="min-h-[42px] rounded-xl bg-ink px-4 font-semibold text-white">
            দেখান
          </button>
        </form>
        <form action={setExamFlag.bind(null, exam.id, "holdAdmitOnDues", !exam.holdAdmitOnDues)}>
          <button
            type="submit"
            role="switch"
            aria-checked={exam.holdAdmitOnDues}
            className="flex w-full items-center gap-3 rounded-[14px] border-0 bg-warn-soft p-3.5 text-left font-sans text-warn-ink"
          >
            <SwitchTrack on={exam.holdAdmitOnDues} />
            <span className="text-sm leading-normal">
              <b>ফি বকেয়া থাকলে কার্ড আটকে রাখুন</b>
              <br />
              {exam.holdAdmitOnDues ? "চালু: বকেয়া পরিশোধ হলে কার্ড নিজে থেকে খুলে যাবে।" : "বন্ধ: সবার কার্ড একসাথে প্রকাশ হবে।"}
            </span>
          </button>
        </form>
        {students.length === 0 ? (
          <p className="text-sm text-muted">এই শ্রেণি ও শাখার কোনো শিক্ষার্থী এই পরীক্ষার সময়সূচিতে নেই।</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {students.map((s) => (
              <li key={s.id}>
                <Link
                  href={`${base}&student=${encodeURIComponent(s.studentCode)}`}
                  aria-current={s.id === selected?.id ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-2.5 border-b border-divider px-1 py-2.5 text-[15px] text-ink hover:text-ink",
                    s.id === selected?.id && "bg-brand-soft",
                  )}
                >
                  <span className="w-7 font-semibold text-muted">{s.roll === null ? "—" : toBn(s.roll)}</span>
                  <span className="flex-1 font-semibold">{s.name}</span>
                  {s.blocked ? <Badge tone="danger">ফি বকেয়া — আটকে</Badge> : <Badge tone="success">প্রস্তুত</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="flex min-w-0 flex-[999_1_620px] justify-center rounded-3xl bg-[#E9ECF5] px-5 py-8 print:bg-white print:p-0">
        {selected ? <AdmitCard school={school} exam={exam} student={selected} schedule={schedule} /> : <p className="text-muted">বাম থেকে একজন শিক্ষার্থী বেছে নিন।</p>}
      </div>
    </div>
  );
}
