import type { Metadata } from "next";
import { ComplaintInbox } from "@/components/admin/complaints/ComplaintInbox";
import { AdminPageHeader, Callout } from "@/components/admin/ui";
import { ROLE_LABELS } from "@/components/complaint/rules";
import { requireRole } from "@/lib/auth/session";
import { complaintLog, inbox, viewerOf } from "@/lib/data/complaints";

export const metadata: Metadata = { title: "অভিযোগ ব্যবস্থাপনা" };

export default async function ComplaintsAdminPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const me = await requireRole(["school_admin", "staff", "president", "teacher"], "/admin/complaints");
  const viewer = viewerOf(me);
  const { id } = await searchParams;
  if (!viewer) {
    return (
      <>
        <AdminPageHeader title="অভিযোগ ব্যবস্থাপনা" />
        <Callout tone="warn">আপনার অ্যাকাউন্টে অভিযোগ দেখার অনুমতি নেই। সাধারণ শিক্ষক ও স্টাফ অভিযোগ জমা দিতে পারেন, কিন্তু দেখতে পারেন না।</Callout>
      </>
    );
  }
  const list = await inbox(viewer, me.id);
  const selected = list.find((c) => c.id === id) ?? list[0] ?? null;
  const log = selected ? await complaintLog(selected.id) : [];
  const viewerLabel = viewer === "all" ? "সুপার অ্যাডমিন (সব)" : ROLE_LABELS[viewer as keyof typeof ROLE_LABELS];
  return (
    <>
      <AdminPageHeader title="অভিযোগ ব্যবস্থাপনা" subtitle="যে আইডিতে লগইন, শুধু তার অনুমতি থাকা অভিযোগই দেখা যায়" />
      <ComplaintInbox list={list} selected={selected} log={log} viewerLabel={viewerLabel} />
    </>
  );
}
