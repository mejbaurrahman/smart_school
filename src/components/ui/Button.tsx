import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "dark" | "accent" | "white" | "ghost-dark";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong hover:text-white",
  outline: "border border-line-strong bg-white text-ink hover:text-ink hover:border-muted",
  dark: "bg-ink text-white hover:bg-[#1c2650] hover:text-white",
  accent: "bg-accent text-ink font-bold hover:bg-[#e8930a] hover:text-ink",
  white: "bg-white text-ink hover:text-ink",
  "ghost-dark": "border border-[#3B4468] bg-transparent text-white hover:text-white hover:border-on-dark",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-[46px] px-[18px] rounded-xl text-[15px]",
  md: "min-h-12 px-[18px] rounded-xl text-[15px]",
  lg: "min-h-14 px-[26px] rounded-[14px] text-[17px]",
};

function classes(variant: Variant, size: Size, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-sans font-semibold transition-colors disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type Common = { variant?: Variant; size?: Size };

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={classes(variant, size, className)} {...rest} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: Common & ComponentProps<typeof Link>) {
  return <Link className={classes(variant, size, className)} {...rest} />;
}
