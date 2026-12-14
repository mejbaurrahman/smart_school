import type { Metadata } from "next";
import { AdmitCards } from "@/components/admin/admit/AdmitCards";
import { AdminPageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "এডমিট কার্ড" };

export default function AdmitCardsPage() {
  return (
    <>
      <AdminPageHeader
        title="এডমিট কার্ড"
        subtitle="বার্ষিক পরীক্ষা ২০২৬ · প্রবেশপত্র তৈরি ও বিতরণ"
        actions={
          <>
            <Button size="sm" variant="outline">৭ম শ্রেণির সব PDF</Button>
            <Button size="sm">অ্যাপে প্রকাশ করুন</Button>
          </>
        }
      />
      <AdmitCards />
    </>
  );
}
