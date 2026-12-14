import { cn } from "@/lib/cn";

/** The design's `.wrap`: centered, 1200px max, 24px gutters. */
export function Container({
  className,
  children,
  id,
}: {
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <div id={id} className={cn("mx-auto box-border w-full max-w-[1200px] px-6", className)}>
      {children}
    </div>
  );
}
