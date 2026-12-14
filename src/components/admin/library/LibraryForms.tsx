"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { addBook, issueBook, type LibState } from "@/lib/actions/library";

export function IssueForm({ defaultDue }: { defaultDue: string }) {
  const [state, action, pending] = useActionState<LibState, FormData>(issueBook, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <TextField compact label="শিক্ষার্থী আইডি / আইডি কার্ড স্ক্যান" name="studentCode" placeholder="SS-2022-0418" required className="flex-[1_1_200px]" />
        <TextField compact label="বইয়ের বারকোড" name="bookCode" placeholder="BK-000001" required className="flex-[1_1_200px]" />
        <TextField compact label="ফেরতের তারিখ" name="dueOn" type="date" defaultValue={defaultDue} className="flex-[0_1_170px]" />
        <Button size="sm" type="submit" className="px-5" disabled={pending}>
          ইস্যু করুন
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function AddBookButton({ categories }: { categories: string[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<LibState, FormData>(addBook, {});
  if (!open)
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        + নতুন বই যোগ
      </Button>
    );
  return (
    <form action={action} className="flex w-full flex-col gap-2 rounded-xl border border-line bg-white p-3">
      <div className="flex flex-wrap gap-2">
        <TextField compact label="বইয়ের নাম" name="title" required className="flex-[2_1_200px]" />
        <TextField compact label="লেখক" name="author" className="flex-[1_1_150px]" />
        <TextField compact label="ধরন" name="category" list="book-cats" className="flex-[1_1_150px]" />
        <datalist id="book-cats">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <TextField compact label="কপি" name="copies" defaultValue="1" inputMode="numeric" className="w-20" />
        <TextField compact label="বারকোড (খালি = নতুন)" name="code" className="flex-[1_1_140px]" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          যোগ করুন
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
          বন্ধ
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
