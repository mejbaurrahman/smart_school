"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { reviewAdmission, type ReviewState } from "@/lib/actions/admissions";

export function Review({ id }: { id: string }) {
  const [acc, accept, accepting] = useActionState<ReviewState, FormData>(reviewAdmission.bind(null, id, "accept"), {});
  const [rej, reject, rejecting] = useActionState<ReviewState, FormData>(reviewAdmission.bind(null, id, "reject"), {});
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <form action={accept} className="flex items-center gap-2">
          <input name="section" aria-label="শাখা" placeholder="শাখা (ক)" className="h-9 w-24 rounded-[10px] border border-line-strong px-2 text-sm" />
          <Button type="submit" size="sm" disabled={accepting}>
            ভর্তি করুন
          </Button>
        </form>
        <form action={reject} onSubmit={(e) => !confirm("আবেদনটি বাতিল করবেন?") && e.preventDefault()}>
          <Button type="submit" size="sm" variant="outline" disabled={rejecting}>
            বাতিল
          </Button>
        </form>
      </div>
      <FormMessage state={acc.ok || acc.error ? acc : rej} />
    </div>
  );
}
