import type { Metadata } from "next";
import Link from "next/link";
import { NewExamButton, RoomForm, ScheduleForm } from "@/components/admin/exams/ExamForms";
import { SeatPlan } from "@/components/admin/exams/SeatPlan";
import { StepTracker, type Step } from "@/components/admin/StepTracker";
import { AdminPageHeader, Badge, Callout, Panel, PanelTitle, ProgressBar, Table, Th } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { Button, ButtonLink } from "@/components/ui/Button";
import { bnTime } from "@/lib/academic";
import { deleteRoom, deleteScheduleRow, setExamFlag } from "@/lib/actions/exams";
import { requireStaffPage } from "@/lib/actions/guard";
import { toBn } from "@/lib/bn";
import { bnDate, todayISO } from "@/lib/dates";
import { currentExam, examinees, examRooms, examSchedule, listExams, marksProgress, seatPlan, studentsWithDues, subjectsFor } from "@/lib/data/exams";

export const metadata: Metadata = { title: "পরীক্ষা ব্যবস্থাপনা" };

const WD = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const shortDay = (iso: string) => `${bnDate(iso, false)}, ${WD[new Date(`${iso}T12:00:00Z`).getUTCDay()]}`;
const classRange = (a: number, b: number) => (a === b ? CLASS_LABELS[a - 1] : `${CLASS_LABELS[a - 1]}–${CLASS_LABELS[b - 1]}`);

type Props = { searchParams: Promise<{ exam?: string; room?: string; class?: string }> };

export default async function ExamsPage({ searchParams }: Props) {
  const me = await requireStaffPage("/admin/exams");
  const sp = await searchParams;
  const exams = await listExams();
  const exam = exams.find((e) => e.id === sp.exam) ?? (await currentExam(exams));
  const year = Number(todayISO().slice(0, 4));

  if (!exam) {
    return (
      <>
        <AdminPageHeader title="পরীক্ষা ব্যবস্থাপনা" actions={<NewExamButton year={year} />} />
        <Panel className="text-muted">এখনো কোনো পরীক্ষা তৈরি হয়নি। “+ নতুন পরীক্ষা” চাপুন।</Panel>
      </>
    );
  }

  const [schedule, rooms] = await Promise.all([examSchedule(exam.id), examRooms(exam.id)]);
  const students = await examinees(schedule);
  const dues = await studentsWithDues(students.map((s) => s.id));
  const seats = seatPlan(rooms, students);
  const held = exam.holdAdmitOnDues ? students.filter((s) => dues.has(s.id)).length : 0;
  const classes = [...new Set(students.map((s) => s.classLevel))];
  const cls = Number(sp.class) || classes[0] || 7;
  const subjects = (await subjectsFor(cls)).map((s) => s.name);
  const scheduled = [...new Set(schedule.filter((r) => cls >= r.classFrom && cls <= r.classTo).map((r) => r.subject))];
  const progress = await marksProgress(exam.id, cls, scheduled.length ? scheduled : subjects);
  const marksDone = progress.length > 0 && progress.every((p) => p.pct === 100);
  const anyMarks = progress.some((p) => p.done > 0);
  const roomIdx = Math.min(Math.max(0, Number(sp.room) || 0), Math.max(0, rooms.length - 1));
  const canPublishResults = me.role === "school_admin" || me.role === "super_admin";

  const flags: [boolean, boolean, boolean, boolean, boolean, boolean, boolean] = [
    true,
    schedule.length > 0,
    rooms.length > 0 && seats.unseated === 0,
    rooms.length > 0 && rooms.every((r) => r.invigilators),
    exam.admitPublished,
    marksDone,
    exam.resultsPublished,
  ];
  const firstTodo = flags.indexOf(false);
  const labels = ["পরীক্ষা তৈরি", "সময়সূচি", "সিট প্ল্যান", "পরিদর্শক দায়িত্ব", "এডমিট কার্ড", "নম্বর জমা", "ফলাফল প্রকাশ"];
  const steps: Step[] = labels.map((label, i) => ({
    label,
    state: flags[i] ? "done" : i === firstTodo ? "current" : "todo",
    href: i === 4 ? `/admin/admit-cards?exam=${exam.id}` : undefined,
  }));
  const span = exam.startsOn ? `${bnDate(exam.startsOn, false)}${exam.endsOn && exam.endsOn !== exam.startsOn ? ` – ${bnDate(exam.endsOn, false)}` : ""}` : "তারিখ ঠিক হয়নি";

  return (
    <>
      <AdminPageHeader
        title="পরীক্ষা ব্যবস্থাপনা"
        subtitle={`${exam.name} ${toBn(exam.year)} · ${span}`}
        actions={
          <>
            <form className="flex items-center gap-2 text-sm font-semibold">
              <label className="flex items-center gap-2">
                পরীক্ষা
                <select name="exam" defaultValue={exam.id} className="h-[46px] rounded-xl border border-line-strong bg-white px-3 font-sans text-[15px]">
                  {exams.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} {toBn(e.year)}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit" size="sm" variant="outline">
                দেখুন
              </Button>
            </form>
            <NewExamButton year={year} />
          </>
        }
      />
      <StepTracker steps={steps} label="পরীক্ষার ধাপ" />

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex flex-[999_1_600px] flex-col gap-3">
          <PanelTitle
            action={
              <form action={setExamFlag.bind(null, exam.id, "admitPublished", !exam.admitPublished)}>
                <Button type="submit" size="sm" variant={exam.admitPublished ? "outline" : "primary"}>
                  {exam.admitPublished ? "অ্যাপ থেকে সরান" : "ওয়েবসাইট ও অ্যাপে প্রকাশ"}
                </Button>
              </form>
            }
          >
            পরীক্ষার সময়সূচি
          </PanelTitle>
          {schedule.length === 0 ? (
            <p className="text-muted">নিচের ফর্ম থেকে বিষয়ভিত্তিক তারিখ যোগ করুন।</p>
          ) : (
            <Table minWidth={680}>
              <thead>
                <tr>
                  <Th className="w-[22%]">তারিখ</Th>
                  <Th className="w-[14%]">শ্রেণি</Th>
                  <Th className="w-[26%]">বিষয়</Th>
                  <Th className="w-[24%]">সময়</Th>
                  <Th className="w-[14%]">
                    <span className="sr-only">কাজ</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((r) => (
                  <tr key={r.id}>
                    <th scope="row" className="font-semibold">{shortDay(r.day)}</th>
                    <td>{classRange(r.classFrom, r.classTo)}</td>
                    <td>{r.subject}</td>
                    <td>
                      {bnTime(r.startTime)}–{bnTime(r.endTime)}
                    </td>
                    <td className="text-right!">
                      <form action={deleteScheduleRow.bind(null, exam.id, r.id)}>
                        <button type="submit" className="text-sm text-[#B91C1C]">
                          মুছুন
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <ScheduleForm examId={exam.id} subjects={subjects} />
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3">
          <h2 className="text-xl">প্রস্তুতি এক নজরে</h2>
          <dl className="m-0 flex flex-col gap-3 text-[15px]">
            {(
              [
                ["মোট পরীক্ষার্থী", toBn(students.length), ""],
                ["এডমিট কার্ড প্রস্তুত", toBn(students.length - held), "text-success"],
                ["ফি বকেয়ার কারণে আটকে আছে", toBn(held), held ? "text-[#B91C1C]" : ""],
                ["আসন বাকি", toBn(seats.unseated), seats.unseated ? "text-[#B91C1C]" : ""],
              ] as const
            ).map(([k, v, c]) => (
              <div key={k} className="flex justify-between">
                <dt>{k}</dt>
                <dd className={`m-0 font-bold ${c}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href={`/admin/admit-cards?exam=${exam.id}`} size="sm" className="mt-1.5">
            এডমিট কার্ড দেখুন →
          </ButtonLink>
        </Panel>
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <SeatPlan examId={exam.id} rooms={seats.plan} current={roomIdx} />
        <Panel className="flex flex-[1_1_320px] flex-col gap-1">
          <h2 className="mb-1.5 text-xl">কক্ষ ও পরিদর্শক</h2>
          {rooms.map((r) => (
            <div key={r.id} className="flex items-start justify-between gap-3 border-b border-divider py-2.5 text-[15px]">
              <div>
                <b>{r.name}</b> <span className="text-[13px] text-muted">({toBn(r.capacity)} আসন)</span>
              </div>
              <span className="flex-1 text-right text-body">{r.invigilators ?? <span className="text-[#B91C1C]">পরিদর্শক দেওয়া হয়নি</span>}</span>
              <form action={deleteRoom.bind(null, exam.id, r.id)}>
                <button type="submit" aria-label={`${r.name} মুছুন`} className="text-sm text-muted hover:text-[#B91C1C]">
                  ✕
                </button>
              </form>
            </div>
          ))}
          <RoomForm examId={exam.id} />
        </Panel>
        <Panel className="flex flex-[1_1_320px] flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">নম্বর জমার অগ্রগতি ({CLASS_LABELS[cls - 1]})</h2>
            {classes.length > 1 && (
              <form className="flex gap-1.5">
                <input type="hidden" name="exam" value={exam.id} />
                <select name="class" defaultValue={cls} aria-label="শ্রেণি" className="h-9 rounded-[10px] border border-line-strong bg-white px-2 text-sm">
                  {classes.map((c) => (
                    <option key={c} value={c}>
                      {CLASS_LABELS[c - 1]}
                    </option>
                  ))}
                </select>
                <button type="submit" className="text-sm font-semibold text-brand-strong">
                  দেখুন
                </button>
              </form>
            )}
          </div>
          {progress.map((p) => (
            <div key={p.subject} className="flex items-center gap-3">
              <span className="w-[150px] shrink-0 text-[15px]">{p.subject}</span>
              <div className="flex-1">
                <ProgressBar value={p.pct} label={p.subject} thickness={10} color={p.pct === 100 ? "#16A34A" : "#4F46E5"} />
              </div>
              <span className="w-12 text-right text-sm font-semibold">{toBn(p.pct)}%</span>
            </div>
          ))}
          <div className="text-[13px] text-muted">শিক্ষকরা অ্যাপ থেকে নম্বর দেন → প্রধান শিক্ষক প্রকাশ করলে ফলাফল অভিভাবকের অ্যাপ ও ওয়েবসাইটে দেখা যায়।</div>
          <div className="flex flex-wrap items-center gap-2 border-t border-divider pt-3">
            {exam.resultsPublished ? <Badge tone="success">ফলাফল প্রকাশিত</Badge> : <Badge tone="neutral">ফলাফল প্রকাশ হয়নি</Badge>}
            {canPublishResults && (anyMarks || exam.resultsPublished) && (
              <form action={setExamFlag.bind(null, exam.id, "resultsPublished", !exam.resultsPublished)}>
                <Button type="submit" size="sm" variant={exam.resultsPublished ? "outline" : "primary"}>
                  {exam.resultsPublished ? "প্রকাশ বন্ধ করুন" : "ফলাফল প্রকাশ করুন"}
                </Button>
              </form>
            )}
            <Link href={`/admin/exams/results?exam=${exam.id}&class=${cls}`} className="text-sm font-semibold">
              ফলাফলের তালিকা →
            </Link>
          </div>
        </Panel>
      </div>
      {!marksDone && exam.resultsPublished && <Callout tone="warn">সব নম্বর জমা হওয়ার আগেই ফলাফল প্রকাশ করা হয়েছে।</Callout>}
    </>
  );
}
