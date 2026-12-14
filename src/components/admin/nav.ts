import type { IconName } from "@/components/ui/Icon";

/** Admin sidebar menu. Items without `href` have no screen yet. */
export const ADMIN_MENU: { label: string; icon: IconName; href?: string }[] = [
  { label: "ড্যাশবোর্ড", icon: "dashboard", href: "/admin" },
  { label: "শিক্ষার্থী", icon: "user", href: "/admin/students" },
  { label: "শিক্ষক ও স্টাফ", icon: "users", href: "/admin/staff" },
  { label: "হাজিরা", icon: "check", href: "/admin/attendance" },
  { label: "পরীক্ষা ও ফলাফল", icon: "bars", href: "/admin/exams" },
  { label: "ফি ও হিসাব", icon: "wallet", href: "/admin/fees" },
  { label: "এডমিট কার্ড", icon: "admit", href: "/admin/admit-cards" },
  { label: "ক্লাস রুটিন", icon: "calendar", href: "/admin/routine" },
  { label: "নোটিশ ও SMS", icon: "bell", href: "/admin/notices" },
  { label: "লাইব্রেরি", icon: "book", href: "/admin/library" },
  { label: "আইডি কার্ড", icon: "idcard", href: "/admin/id-cards" },
  { label: "ভর্তি আবেদন", icon: "document", href: "/admin/admissions" },
  { label: "অভিযোগ", icon: "alert", href: "/admin/complaints" },
  { label: "পরিবহন", icon: "van" },
  { label: "সেটিংস", icon: "settings" },
];
