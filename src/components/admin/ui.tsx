import type { HTMLAttributes, ReactNode, TableHTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Page title row: heading + subtitle on the left, actions on the right. */
export function AdminPageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[26px] sm:text-[30px]">{title}</h1>
        {subtitle && <div className="text-[15px] text-muted">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/** Admin surface: radius 18, padding 24. */
export function Panel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("box-border min-w-0 rounded-[18px] border border-line bg-white p-6", className)} {...rest} />;
}

export function PanelTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl">{children}</h2>
      {action}
    </div>
  );
}

/** Stat card. `kpi` is the larger dashboard variant. */
export function StatCard({
  label,
  value,
  note,
  dot,
  kpi,
  valueClassName,
  noteClassName,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  dot?: string;
  kpi?: boolean;
  valueClassName?: string;
  noteClassName?: string;
}) {
  return (
    <Panel className={cn("flex flex-col", kpi ? "gap-2 p-5" : "gap-0.5 p-[18px]")}>
      <div className="flex items-center justify-between">
        <span className={cn("text-muted", kpi ? "text-[15px]" : "text-sm")}>{label}</span>
        {dot && <span className="size-2.5 rounded-full" style={{ background: dot }} />}
      </div>
      <div className={cn("font-display font-extrabold", kpi ? "text-[32px]" : "text-[28px]", valueClassName)}>{value}</div>
      {note && <div className={cn("text-muted", kpi ? "text-sm" : "text-[13px]", noteClassName)}>{note}</div>}
    </Panel>
  );
}

export function StatGrid({ children, min = 200 }: { children: ReactNode; min?: number }) {
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fit,minmax(${min}px,1fr))` }}>
      {children}
    </div>
  );
}

export type Tone = "success" | "warn" | "danger" | "info" | "neutral" | "brand";

const TONES: Record<Tone, string> = {
  success: "bg-[#DCFCE7] text-[#166534]",
  warn: "bg-[#FEF3C7] text-[#92400E]",
  danger: "bg-[#FEE2E2] text-[#991B1B]",
  info: "bg-[#E0F2FE] text-[#075985]",
  brand: "bg-[#E0E7FF] text-[#3730A3]",
  neutral: "bg-divider text-body",
};

export function Badge({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold", TONES[tone], className)}>
      {children}
    </span>
  );
}

/** Horizontally scrollable table wrapper with the design's `.t` styles. */
export function Table({ minWidth = 560, className, ...rest }: { minWidth?: number } & TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="relative overflow-x-auto">
      <table
        style={{ minWidth }}
        className={cn(
          "w-full border-separate border-spacing-0 text-[15px]",
          "[&_td]:border-b [&_td]:border-divider [&_td]:px-3.5 [&_td]:py-3 [&_td]:text-left [&_td]:align-middle",
          "[&_tbody_th]:border-b [&_tbody_th]:border-divider [&_tbody_th]:px-3.5 [&_tbody_th]:py-3 [&_tbody_th]:text-left [&_tbody_th]:align-middle",
          "[&_tbody_tr:last-child>*]:border-b-0",
          className,
        )}
        {...rest}
      />
    </div>
  );
}

export function Th({ className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn("border-b border-divider bg-canvas px-3.5 py-3 text-left text-sm font-semibold text-muted first:rounded-tl-xl last:rounded-tr-xl", className)}
      {...rest}
    />
  );
}

export function Td(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} />;
}

/** Square initial avatar. */
export function Initial({ children, bg = "#E0E7FF", fg = "#4338CA", size = 36 }: { children: ReactNode; bg?: string; fg?: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[10px] font-bold"
      style={{ width: size, height: size, background: bg, color: fg }}
    >
      {children}
    </span>
  );
}

/** Numbered pager (visual; wire to real data later). */
export function Pager({ pages, current, onChange }: { pages: number; current: number; onChange?: (p: number) => void }) {
  const bn = "০১২৩৪৫৬৭৮৯";
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-current={i === current ? "page" : undefined}
          onClick={() => onChange?.(i)}
          className={cn(
            "size-10 rounded-[10px] font-sans",
            i === current ? "bg-brand font-semibold text-white" : "border border-line-strong bg-white",
          )}
        >
          {String(i + 1).replace(/\d/g, (d) => bn[Number(d)])}
        </button>
      ))}
    </div>
  );
}

/** Row of class buttons (১ম … ১০ম); selected is filled brand. */
export function ClassTabs({
  labels,
  value,
  onChange,
  label = "শ্রেণি নির্বাচন",
}: {
  labels: readonly string[];
  value: number;
  onChange: (i: number) => void;
  label?: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {labels.map((l, i) => (
        <button
          key={l}
          type="button"
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className={cn(
            "h-11 min-w-[60px] rounded-xl border px-2 font-display text-base font-bold",
            i === value ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink hover:border-muted",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Tinted callout box. */
export function Callout({ tone, children, className }: { tone: "warn" | "brand" | "success" | "danger" | "purple"; children: ReactNode; className?: string }) {
  const t = {
    warn: "bg-warn-soft text-warn-ink",
    brand: "bg-[#E0E7FF] text-brand-deep",
    success: "bg-success-soft text-[#14532D]",
    danger: "bg-[#FEE2E2] text-[#7F1D1D]",
    purple: "bg-[#EDE9FE] text-[#4C1D95]",
  }[tone];
  return <div className={cn("rounded-2xl px-[18px] py-4 text-[15px] leading-relaxed", t, className)}>{children}</div>;
}

/** Thin horizontal progress bar (0–100). */
export function ProgressBar({ value, label, color = "#4F46E5", thickness = 8 }: { value: number; label: string; color?: string; thickness?: number }) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="rounded-full bg-divider"
      style={{ height: thickness }}
    >
      <div className="rounded-full" style={{ height: thickness, width: `${Math.min(100, value)}%`, background: color }} />
    </div>
  );
}
