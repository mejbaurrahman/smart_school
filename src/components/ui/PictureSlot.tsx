import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Placeholder for a real photo; swap for next/image once photos exist. */
export function PictureSlot({
  label,
  className,
  style,
}: {
  label: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      style={style}
      className={cn(
        "flex shrink-0 items-center justify-center bg-brand-tint text-center font-semibold text-brand",
        className,
      )}
    >
      {label}
    </div>
  );
}
