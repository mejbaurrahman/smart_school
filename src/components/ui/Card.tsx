import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** White bordered surface: the design's `.card` (radius 24, padding 28). */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("box-border min-w-0 rounded-3xl border border-line bg-white p-7", className)}
      {...rest}
    />
  );
}
