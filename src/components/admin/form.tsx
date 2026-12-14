/** Small form pieces shared by the admin screens. */
import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const selectCls =
  "box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 font-sans text-[15px] font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function SelectBox({ label, className, children, ...rest }: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-body", className)}>
      {label}
      <select {...rest} className={selectCls}>
        {children}
      </select>
    </label>
  );
}

export function FormMessage({ state }: { state: { ok?: string; error?: string } }) {
  if (state.error)
    return (
      <p role="alert" className="m-0 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B]">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="m-0 rounded-xl bg-success-soft px-3.5 py-2.5 text-sm font-semibold text-[#166534]">
        {state.ok}
      </p>
    );
  return null;
}

export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>;
}
