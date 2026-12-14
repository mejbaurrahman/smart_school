import { cn } from "@/lib/cn";

/** Visual toggle track; pair with a <button role="switch"> wrapper. */
export function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative h-[26px] w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-dropzone")}
    >
      <span
        className={cn("absolute top-[3px] size-5 rounded-full bg-white transition-[left]", on ? "left-[21px]" : "left-[3px]")}
      />
    </span>
  );
}
