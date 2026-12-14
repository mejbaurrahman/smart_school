import type { Metadata } from "next";
import { NoticeComposer } from "@/components/admin/notices/NoticeComposer";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "নোটিশ ও SMS" };

export default function NoticesPage() {
  return (
    <>
      <AdminPageHeader
        title="নোটিশ ও SMS পাঠান"
        subtitle="এক জায়গা থেকে অ্যাপ, SMS আর ওয়েবসাইটে একসাথে নোটিশ"
        actions={
          <div className="rounded-xl border border-line bg-white px-4 py-2.5 text-[15px]">
            SMS ব্যালান্স: <b>১২,৪৫০</b>
          </div>
        }
      />
      <NoticeComposer />
    </>
  );
}
