import type { Metadata } from "next";
import { IdCardDesigner } from "@/components/admin/id-cards/IdCardDesigner";
import { AdminPageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "ডিজিটাল আইডি কার্ড" };

export default function IdCardsPage() {
  return (
    <>
      <AdminPageHeader
        title="ডিজিটাল আইডি কার্ড"
        subtitle="QR কোডসহ কার্ড — হাজিরা, লাইব্রেরি আর বাসে স্ক্যান হয়"
        actions={
          <>
            <Button size="sm" variant="outline">PDF ডাউনলোড</Button>
            <Button size="sm">৭ম (ক)-এর ৪২টি কার্ড প্রিন্ট</Button>
          </>
        }
      />
      <IdCardDesigner />
    </>
  );
}
