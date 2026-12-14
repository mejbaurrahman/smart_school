import type { Metadata } from "next";
import { ComplaintInbox } from "@/components/admin/complaints/ComplaintInbox";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "অভিযোগ ব্যবস্থাপনা" };

export default function ComplaintsAdminPage() {
  return (
    <>
      <AdminPageHeader
        title="অভিযোগ ব্যবস্থাপনা"
        subtitle="যে আইডিতে লগইন, শুধু তার অনুমতি থাকা অভিযোগই দেখা যায় · নমুনা ডেটা"
      />
      <ComplaintInbox />
    </>
  );
}
