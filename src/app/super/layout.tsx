import type { Metadata } from "next";
import { SuperNav } from "@/components/super/SuperNav";
import { requireSuperAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "সুপার অ্যাডমিন", template: "%s — সুপার অ্যাডমিন" },
  robots: { index: false },
};

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSuperAdmin();
  return (
    <div className="flex min-h-screen flex-wrap bg-canvas">
      <SuperNav userName={user.name} />
      <main className="box-border flex min-w-0 flex-[999_1_560px] flex-col gap-6 px-5 py-7 sm:px-8">{children}</main>
    </div>
  );
}
