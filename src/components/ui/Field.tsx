import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

const control =
  "box-border min-h-[50px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-3 font-sans text-[15px] font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

type FieldProps = { label: ReactNode; className?: string; /** 46px admin density */ compact?: boolean };

const ctl = (compact?: boolean, extra?: string) => cn(control, compact && "min-h-[46px] py-2.5", extra);

function FieldLabel({ label, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-body", className)}>
      {label}
      {children}
    </label>
  );
}

export function TextField({ label, className, compact, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldLabel label={label} className={className}>
      <input className={ctl(compact)} {...rest} />
    </FieldLabel>
  );
}

export function SelectField({
  label,
  className,
  options,
  compact,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] }) {
  return (
    <FieldLabel label={label} className={className}>
      <select className={ctl(compact)} {...rest}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </FieldLabel>
  );
}

export function TextAreaField({
  label,
  className,
  compact,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldLabel label={label} className={className}>
      <textarea className={ctl(compact, "resize-y leading-relaxed")} {...rest} />
    </FieldLabel>
  );
}
