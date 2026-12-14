/** Navigation and contact details shared across the public website. */
export const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/committee", label: "শিক্ষক ও কমিটি" },
  { href: "/admission", label: "ভর্তি" },
  { href: "/#result", label: "ফলাফল" },
  { href: "/fee", label: "ফি পরিশোধ" },
  { href: "/#notice", label: "নোটিশ" },
  { href: "/complaint", label: "অভিযোগ" },
] as const;

/** Portal entry points. */
export const PORTAL_LINKS = {
  admin: "/admin",
  teacher: "/teacher",
  parentApp: "/app",
} as const;
