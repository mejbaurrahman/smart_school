import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Pill toggle used for filters (selected = filled brand). */
export function Chip({
  selected,
  className,
  ...rest
}: { selected: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "h-11 rounded-full border px-4 font-sans text-[15px] font-semibold transition-colors",
        selected ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink hover:border-muted",
        className,
      )}
      {...rest}
    />
  );
}
