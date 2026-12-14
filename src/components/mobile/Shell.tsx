import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Phone-sized column used by the parent and teacher apps. On wider screens it
 * stays centred at phone width so the layout matches the 390px design.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#E9ECF5]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-canvas shadow-[0_0_40px_rgba(16,25,53,.08)]">
        {children}
      </div>
    </div>
  );
}

/** Scrolling body of a screen: 16px gutters, room for the status bar on top. */
export function ScreenBody({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cn("flex flex-1 flex-col gap-4 px-4 pt-11 pb-4", className)}>{children}</main>;
}

/** Round-cornered 44px back button. */
export function BackLink({ href, onCanvas = true }: { href: string; onCanvas?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="পেছনে"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-[14px] text-ink",
        onCanvas ? "bg-white" : "bg-canvas",
      )}
    >
      <Icon name="back" size={20} strokeWidth={2.2} />
    </Link>
  );
}

/** Back button + screen title row. */
export function ScreenTitle({
  back,
  title,
  sub,
  onCanvas = true,
  size = 21,
  trailing,
}: {
  back: string;
  title: ReactNode;
  sub?: ReactNode;
  onCanvas?: boolean;
  size?: number;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <BackLink href={back} onCanvas={onCanvas} />
      <div className="min-w-0 flex-1">
        <h1 className="font-bold leading-snug" style={{ fontSize: size }}>
          {title}
        </h1>
        {sub && <div className="text-[13px] text-muted">{sub}</div>}
      </div>
      {trailing}
    </div>
  );
}

/** White header bar used by screens with a fixed top section. */
export function TopBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <header className={cn("sticky top-0 z-10 flex flex-col gap-3.5 border-b border-line bg-white px-4 pt-11 pb-3", className)}>
      {children}
    </header>
  );
}

/** White action bar pinned to the bottom of a screen. */
export function BottomBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("sticky bottom-0 z-10 border-t border-line bg-white px-4 pt-3 pb-7", className)}>{children}</div>
  );
}

export type TabItem = { label: string; icon: IconName; href?: string };

/** Bottom tab bar. Items without href are shown but not yet available. */
export function TabBar({
  label,
  items,
  active,
  activeClass = "text-brand",
}: {
  label: string;
  items: readonly TabItem[];
  active: string;
  activeClass?: string;
}) {
  return (
    <nav
      aria-label={label}
      className="sticky bottom-0 z-10 flex h-[76px] shrink-0 items-center justify-around border-t border-line bg-white"
    >
      {items.map((it) => {
        const inner = (
          <>
            <Icon name={it.icon} size={22} />
            {it.label}
          </>
        );
        const base = "flex min-w-14 flex-col items-center gap-0.5 text-xs";
        if (!it.href) {
          return (
            <span key={it.label} aria-disabled="true" title="শিগগিরই আসছে" className={cn(base, "text-muted opacity-70")}>
              {inner}
            </span>
          );
        }
        const on = it.href === active;
        return (
          <Link
            key={it.label}
            href={it.href}
            aria-current={on ? "page" : undefined}
            className={cn(base, on ? cn("font-semibold", activeClass) : "text-muted hover:text-ink")}
          >
            {inner}
          </Link>
        );
      })}
    </nav>
  );
}

/** White rounded card used throughout the phone screens. */
export function MCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("flex flex-col gap-3 rounded-[20px] bg-white p-4", className)}>{children}</section>;
}

export function MCardTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[17px] font-bold">{children}</h2>
      {aside && <span className="text-[13px] text-muted">{aside}</span>}
    </div>
  );
}

/** Centered number + caption tile. */
export function MiniStat({ value, label, color, className }: { value: ReactNode; label: string; color?: string; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-white p-3.5 text-center", className)}>
      <div className="font-display text-2xl font-extrabold" style={{ color }}>
        {value}
      </div>
      <div className="text-[13px] text-muted">{label}</div>
    </div>
  );
}
