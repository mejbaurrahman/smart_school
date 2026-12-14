import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SuperNav } from "@/components/super/SuperNav";
import { requireSuperAdmin } from "@/lib/auth/session";
import { PREVIEW_COOKIE } from "@/lib/tenant";

export const metadata: Metadata = {
  title: { default: "সুপার অ্যাডমিন", template: "%s — সুপার অ্যাডমিন" },
  robots: { index: false },
};

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSuperAdmin();
  const previewing = (await cookies()).get(PREVIEW_COOKIE)?.value;
  return (
    <div className="flex min-h-screen flex-wrap bg-canvas">
      <SuperNav userName={user.name} previewing={previewing} />
      <main className="box-border flex min-w-0 flex-[999_1_560px] flex-col gap-6 px-5 py-7 sm:px-8">{children}</main>
    </div>
  );
}
