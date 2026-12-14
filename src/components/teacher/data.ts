import type { TabItem } from "@/components/mobile/Shell";

export const TEACHER_TABS: readonly TabItem[] = [
  { label: "হোম", icon: "home", href: "/teacher" },
  { label: "হাজিরা", icon: "check", href: "/teacher/attendance" },
  { label: "নম্বর", icon: "bars", href: "/teacher/marks" },
  { label: "হোমওয়ার্ক", icon: "notebook", href: "/teacher/homework" },
];

/** Sample class list for ৭ম (ক), roll order. */
export const CLASS_7A = [
  "আয়েশা সিদ্দিকা",
  "ইমরান হোসেন",
  "জান্নাতুল ফেরদৌস",
  "তাহমিদ রহমান",
  "নাফিসা আক্তার",
  "মাহির চৌধুরী",
  "রাফি আহমেদ",
  "সাদিয়া ইসলাম",
  "সাকিব হাসান",
  "তাসনিম জাহান",
];
