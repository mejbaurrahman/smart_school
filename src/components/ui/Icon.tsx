import type { SVGProps } from "react";

/** Stroke icon paths used across the design (24×24 viewBox). */
const PATHS = {
  graduation: ["M22 10 12 5 2 10l10 5 10-5z", "M6 12v5c3 2 9 2 12 0v-5"],
  check: ["M20 6 9 17l-5-5"],
  upload: ["M12 16V4M7 9l5-5 5 5M5 20h14"],
  lock: ["M4 13a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z", "M8 11V7a4 4 0 0 1 8 0v4"],
  document: ["M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2zM9 13h6M9 17h4"],
  fingerprint: ["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2M20 14v6M14 18v2h2"],
  chart: ["M4 20V10M10 20V4M16 20v-7M22 20H2"],
  card: ["M3 7h18v10H3zM3 11h18M7 15h3"],
  screen: ["M3 5h18v12H3zM8 21h8M12 17v4"],
  sparkle: ["M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"],
  bus: ["M5 17h14V7a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3zM5 12h14M8 20v-3M16 20v-3"],
  chat: ["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"],
} as const;

export type IconName = keyof typeof PATHS;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, strokeWidth = 2, ...rest }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
