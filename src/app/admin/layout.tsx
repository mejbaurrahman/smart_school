import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "ম্যানেজমেন্ট ড্যাশবোর্ড", template: "%s — অ্যাডমিন" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["school_admin", "staff"], "/admin");
  return (
    <div className="flex min-h-screen flex-wrap bg-canvas">
      <AdminSidebar userName={user.name} isSuper={user.role === "super_admin"} />
      <main className="box-border flex min-w-0 flex-[999_1_560px] flex-col gap-6 px-5 py-7 sm:px-8">{children}</main>
    </div>
  );
}
