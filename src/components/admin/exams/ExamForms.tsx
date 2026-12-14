"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormMessage } from "@/components/admin/form";
import { CLASS_LABELS } from "@/components/home/data";
import { Button } from "@/components/ui/Button";
import { addRoom, addScheduleRow, createExam, type ExamState } from "@/lib/actions/exams";

const input = "box-border h-10 min-w-0 rounded-[10px] border border-line-strong bg-white px-2.5 font-sans text-sm outline-none focus:border-brand";

function useResetOnOk(state: ExamState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

export function NewExamButton({ year }: { year: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ExamState, FormData>(createExam, {});
  if (!open)
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        + নতুন পরীক্ষা
      </Button>
    );
  return (
    <form action={action} className="flex flex-wrap items-end gap-2 rounded-xl border border-line bg-white p-3">
      <input name="name" aria-label="পরীক্ষার নাম" placeholder="যেমন: বার্ষিক পরীক্ষা" required className={input} />
      <input name="year" aria-label="সাল" defaultValue={year} className={`${input} w-20`} inputMode="numeric" />
      <Button type="submit" size="sm" disabled={pending}>
        তৈরি করুন
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
        বাতিল
      </Button>
      <FormMessage state={state} />
    </form>
  );
}

export function ScheduleForm({ examId, subjects }: { examId: string; subjects: string[] }) {
  const [state, action, pending] = useActionState<ExamState, FormData>(addScheduleRow.bind(null, examId), {});
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-2 border-t border-divider pt-3">
      <div className="flex flex-wrap items-end gap-2">
        <input type="date" name="day" aria-label="তারিখ" required className={input} />
        <input name="subject" aria-label="বিষয়" placeholder="বিষয়" list="exam-subjects" required className={`${input} flex-[1_1_140px]`} />
        <datalist id="exam-subjects">
          {subjects.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        <select name="classFrom" aria-label="শ্রেণি থেকে" defaultValue="1" className={input}>
          {CLASS_LABELS.map((l, i) => (
            <option key={l} value={i + 1}>
              {l}
            </option>
          ))}
        </select>
        <span className="self-center">–</span>
        <select name="classTo" aria-label="শ্রেণি পর্যন্ত" defaultValue="10" className={input}>
          {CLASS_LABELS.map((l, i) => (
            <option key={l} value={i + 1}>
              {l}
            </option>
          ))}
        </select>
        <input type="time" name="startTime" aria-label="শুরু" defaultValue="10:00" className={input} />
        <input type="time" name="endTime" aria-label="শেষ" defaultValue="13:00" className={input} />
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          + যোগ
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function RoomForm({ examId }: { examId: string }) {
  const [state, action, pending] = useActionState<ExamState, FormData>(addRoom.bind(null, examId), {});
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-2 border-t border-divider pt-3">
      <div className="flex flex-wrap gap-2">
        <input name="name" aria-label="কক্ষ" placeholder="কক্ষ ২০৪" required className={`${input} flex-[1_1_100px]`} />
        <input name="capacity" aria-label="আসন" placeholder="আসন" inputMode="numeric" required className={`${input} w-20`} />
      </div>
      <input name="invigilators" aria-label="পরিদর্শক" placeholder="পরিদর্শক (কমা দিয়ে)" className={input} />
      <Button type="submit" size="sm" variant="outline" disabled={pending} className="self-start">
        + কক্ষ যোগ
      </Button>
      <FormMessage state={state} />
    </form>
  );
}
