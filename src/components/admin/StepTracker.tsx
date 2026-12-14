import Link from "next/link";
import { cn } from "@/lib/cn";

export type Step = { label: string; state: "done" | "current" | "todo"; href?: string };

const BN = ["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const STATE_LABEL = { done: "সম্পন্ন", current: "চলছে", todo: "বাকি" };

/** Workflow step cards (exam pipeline). */
export function StepTracker({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol aria-label={label} className="m-0 flex list-none flex-wrap gap-2.5 p-0">
      {steps.map((s, i) => {
        const body = (
          <>
            <span
              className={cn(
                "flex size-[30px] items-center justify-center rounded-full font-bold",
                s.state === "done" && "bg-[#16A34A] text-white",
                s.state === "current" && "bg-brand text-white",
                s.state === "todo" && "bg-divider text-muted",
              )}
            >
              {s.state === "done" ? "✓" : BN[i]}
            </span>
            <span className="text-[15px] font-bold">{s.label}</span>
            <span className="text-xs text-muted">{STATE_LABEL[s.state]}</span>
          </>
        );
        const cls = cn(
          "flex h-full flex-col gap-2 rounded-[14px] border p-3.5",
          s.state === "current" ? "border-brand bg-brand-soft text-ink" : "border-line bg-white",
          s.state === "todo" ? "text-muted" : "text-ink",
        );
        return (
          <li key={s.label} className="flex-[1_1_130px]" aria-current={s.state === "current" ? "step" : undefined}>
            {s.href ? (
              <Link href={s.href} className={cn(cls, "hover:border-brand hover:text-ink")}>
                {body}
              </Link>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
