"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { reviewPaymentRequest, type ReviewPayState } from "@/lib/actions/fees";

/** Approve / reject buttons for one guardian-reported mobile payment. */
export function OnlineReview({ id }: { id: string }) {
  const [state, run, pending] = useActionState<ReviewPayState, FormData>(
    (_prev, form) => reviewPaymentRequest(id, form.get("decision") === "approve"),
    {},
  );
  if (state.ok) return <span className="text-sm font-semibold text-[#166534]">{state.ok}</span>;
  return (
    <form action={run} className="flex flex-wrap items-center gap-2">
      <Button type="submit" name="decision" value="approve" size="sm" disabled={pending}>
        গ্রহণ
      </Button>
      <Button type="submit" name="decision" value="reject" size="sm" variant="outline" disabled={pending}>
        বাতিল
      </Button>
      {state.error && (
        <span role="alert" className="text-sm font-semibold text-[#B91C1C]">
          {state.error}
        </span>
      )}
    </form>
  );
}
