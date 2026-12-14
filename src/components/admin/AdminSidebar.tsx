"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useSchool } from "@/components/school/SchoolProvider";
import { logout } from "@/lib/actions/auth";
import { ADMIN_MENU } from "./nav";

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

export function AdminSidebar({ userName, isSuper, complaintsOnly = false }: { userName: string; isSuper: boolean; complaintsOnly?: boolean }) {
  const SCHOOL = useSchool();
  const pathname = usePathname();
  return (
    <nav
      aria-label="মূল মেনু"
      className="box-border flex max-w-full flex-[1_1_240px] flex-col gap-1 bg-ink px-4 py-6 text-on-dark"
    >
      <Link href="/" className="flex items-center gap-2.5 px-2 pb-6 text-on-dark hover:text-on-dark">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-white">
          <Icon name="graduation" />
        </span>
        <span>
          <span className="block font-display text-[19px] font-extrabold text-white">{SCHOOL.name}</span>
          <span className="block text-xs">ম্যানেজমেন্ট সিস্টেম</span>
        </span>
      </Link>
      {ADMIN_MENU.filter((m) => !complaintsOnly || m.href === "/admin/complaints").map((m) => {
        const active = m.href ? isActive(pathname, m.href) : false;
        const cls = cn(
          "flex items-center gap-3 rounded-[10px] px-3 py-[11px] text-[15px] font-medium",
          active ? "bg-brand text-white hover:text-white" : "text-on-dark hover:bg-white/5 hover:text-white",
        );
        return m.href ? (
          <Link key={m.label} href={m.href} aria-current={active ? "page" : undefined} className={cls}>
            <Icon name={m.icon} size={20} />
            {m.label}
          </Link>
        ) : (
          <span key={m.label} className={cn(cls, "cursor-default opacity-60 hover:bg-transparent hover:text-on-dark")} title="শীঘ্রই আসছে">
            <Icon name={m.icon} size={20} />
            {m.label}
          </span>
        );
      })}
      <div className="mt-auto flex flex-col gap-2 border-t border-dark-line px-2 pt-4 text-sm">
        <span className="text-white">{userName}</span>
        {!isSuper && (
          <Link href="/account" className="text-on-dark underline hover:text-white">
            পাসওয়ার্ড বদলান
          </Link>
        )}
        {isSuper && (
          <Link href="/super" className="text-on-dark underline hover:text-white">
            সুপার অ্যাডমিন প্যানেল
          </Link>
        )}
        <form action={logout}>
          <button type="submit" className="text-on-dark underline hover:text-white">
            লগআউট
          </button>
        </form>
      </div>
    </nav>
  );
}
