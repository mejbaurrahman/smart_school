"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/cn";

const MENU: { href: string; label: string; icon: IconName }[] = [
  { href: "/super", label: "ওভারভিউ", icon: "graduation" },
  { href: "/super/content", label: "ওয়েবসাইটের লেখা", icon: "document" },
  { href: "/super/data", label: "সব ডেটা টেবিল", icon: "dashboard" },
  { href: "/super/data/users", label: "ব্যবহারকারী", icon: "users" },
  { href: "/super/data/audit_log", label: "অডিট লগ", icon: "book" },
];

export function SuperNav({ userName }: { userName: string }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/super" ? pathname === href : href === "/super/data" ? pathname === href : pathname.startsWith(href);
  return (
    <nav aria-label="সুপার অ্যাডমিন মেনু" className="box-border flex max-w-full flex-[1_1_240px] flex-col gap-1 bg-[#0B1126] px-4 py-6 text-on-dark">
      <div className="flex items-center gap-2.5 px-2 pb-6">
        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-ink">
          <Icon name="lock" />
        </span>
        <span>
          <span className="block font-display text-[19px] font-extrabold text-white">সুপার অ্যাডমিন</span>
          <span className="block text-xs">সব ডেটার নিয়ন্ত্রণ</span>
        </span>
      </div>
      {MENU.map((m) => {
        const on = isActive(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[10px] px-3 py-[11px] text-[15px] font-medium",
              on ? "bg-white/10 text-white hover:text-white" : "text-on-dark hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon name={m.icon} size={20} />
            {m.label}
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col gap-2 border-t border-dark-line px-2 pt-4 text-sm">
        <Link href="/admin" className="text-on-dark underline hover:text-white">
          স্কুলের অ্যাডমিন প্যানেল
        </Link>
        <Link href="/" className="text-on-dark underline hover:text-white">
          ওয়েবসাইট দেখুন
        </Link>
        <span className="text-white">{userName}</span>
        <form action={logout}>
          <button type="submit" className="text-on-dark underline hover:text-white">
            লগআউট
          </button>
        </form>
      </div>
    </nav>
  );
}
