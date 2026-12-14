"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { addEvent, type EventState } from "@/lib/actions/events";

const input = "box-border h-10 min-w-0 rounded-[10px] border border-line-strong bg-white px-2.5 font-sans text-sm outline-none focus:border-brand";

export function EventForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<EventState, FormData>(addEvent, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-2 border-t border-divider pt-3">
      <input name="title" aria-label="অনুষ্ঠানের নাম" placeholder="যেমন: শিক্ষক সভা" required className={input} />
      <div className="flex flex-wrap gap-2">
        <input name="place" aria-label="স্থান" placeholder="স্থান" className={`${input} flex-[1_1_120px]`} />
        <input name="date" type="date" aria-label="তারিখ" defaultValue={today} className={`${input} flex-[1_1_120px]`} />
        <input name="time" type="time" aria-label="সময়" required className={`${input} w-[110px]`} />
      </div>
      <FormMessage state={state} />
      <Button type="submit" size="sm" variant="outline" disabled={pending} className="self-start">
        + সময়সূচিতে যোগ করুন
      </Button>
    </form>
  );
}
