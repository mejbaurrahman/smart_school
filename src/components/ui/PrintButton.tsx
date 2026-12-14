"use client";

import { Button } from "./Button";

export function PrintButton({ label = "প্রিন্ট", variant = "outline", className }: { label?: string; variant?: "outline" | "primary"; className?: string }) {
  return (
    <Button size="sm" variant={variant} className={className} onClick={() => window.print()}>
      {label}
    </Button>
  );
}
