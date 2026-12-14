"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage, SelectBox } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import { COMPLAINT_STATUS } from "@/components/complaint/rules";
import { addComplaintNote, type NoteState } from "@/lib/actions/complaints";

export function NoteForm({ id, status }: { id: string; status: string }) {
  const [state, action, pending] = useActionState<NoteState, FormData>(addComplaintNote.bind(null, id), {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3 border-t border-divider pt-4">
      <TextAreaField compact label="নোট / সিদ্ধান্ত" name="note" rows={2} placeholder="যেমন: শুনানির তারিখ ১৫ তারিখ, প্রধান শিক্ষকের কক্ষে" />
      <div className="flex flex-wrap items-end gap-3">
        <SelectBox label="অবস্থা" name="status" defaultValue={status} className="flex-[1_1_220px]">
          {Object.entries(COMPLAINT_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </SelectBox>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
