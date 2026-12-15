"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import type { ApprovalState } from "@/lib/actions/logins";

/** Approve or reject a teacher's self-registration. */
export function ApproveSignup({
  approve,
  reject,
}: {
  approve: (prev: ApprovalState) => Promise<ApprovalState>;
  reject: (prev: ApprovalState) => Promise<ApprovalState>;
}) {
  const [approved, runApprove, approving] = useActionState<ApprovalState>(approve, {});
  const [rejected, runReject, rejecting] = useActionState<ApprovalState>(reject, {});
  const busy = approving || rejecting;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <form action={runApprove}>
          <Button type="submit" size="sm" disabled={busy}>
            {approving ? "অনুমোদন হচ্ছে…" : "অনুমোদন দিন"}
          </Button>
        </form>
        <form
          action={runReject}
          onSubmit={(e) => {
            if (!confirm("রেজিস্ট্রেশনটি বাতিল করবেন?")) e.preventDefault();
          }}
        >
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
            {rejecting ? "বাতিল হচ্ছে…" : "বাতিল করুন"}
          </Button>
        </form>
      </div>
      <FormMessage state={approved.ok || approved.error ? approved : rejected} />
    </div>
  );
}
