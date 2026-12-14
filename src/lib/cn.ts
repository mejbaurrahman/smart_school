import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom font-size-free theme tokens so overrides like
// `bg-ink` on a `bg-white` Card resolve to the last class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "ink", "body", "muted", "on-dark", "on-brand", "canvas", "line", "line-strong", "divider",
        "dropzone", "dark-line", "brand", "brand-strong", "brand-deep", "brand-soft", "brand-tint",
        "accent", "success", "success-soft", "warn-soft", "warn-ink",
        "danger-soft", "teacher", "teacher-soft", "kiosk", "kiosk-panel", "kiosk-muted",
      ],
    },
  },
});

/** Join class names, letting later Tailwind classes override earlier conflicting ones. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(" "));
}
