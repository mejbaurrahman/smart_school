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
  dashboard: ["M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"],
  user: ["M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  users: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9"],
  bars: ["M4 20V10M10 20V4M16 20v-7"],
  wallet: ["M3 7h18v10H3zM3 11h18"],
  admit: ["M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"],
  calendar: ["M3 5h18v16H3zM3 10h18M8 3v4M16 3v4"],
  bell: ["M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"],
  book: ["M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM20 19v2H6"],
  idcard: ["M3 5h18v14H3zM8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM13 9h5M13 13h5"],
  alert: ["M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"],
  van: ["M5 17h14V7a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3zM5 12h14"],
  settings: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2"],
  send: ["M22 2 11 13M22 2l-7 20-4-9-9-4z"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3"],
  printer: ["M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"],
  thumbprint: ["M12 11c0 3.5-1 6.5-3 9M8.5 6.5A6 6 0 0 1 18 11c0 2-.3 4-1 6M6 9a6 6 0 0 0-.5 2.5c0 1.5-.3 3-1 4.5M12 7a4 4 0 0 1 4 4c0 3-.5 5.5-1.5 8M8 11a4 4 0 0 1 .5-2M3.5 7A10 10 0 0 1 20.5 7"],
  download: ["M12 4v12M7 11l5 5 5-5M5 20h14"],
  back: ["m15 18-6-6 6-6"],
  home: ["M3 10 12 3l9 7v11H3z"],
  pencil: ["M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"],
  notebook: ["M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"],
  file: ["M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"],
  mic: ["M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z", "M5 10a7 7 0 0 0 14 0M12 17v5"],
  phone: ["M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"],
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
