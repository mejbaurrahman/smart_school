import type { Metadata } from "next";
import { RoutineBuilder } from "@/components/admin/routine/RoutineBuilder";
import { AdminPageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "ক্লাস রুটিন তৈরি" };

export default function RoutinePage() {
  return (
    <>
      <AdminPageHeader
        title="ক্লাস রুটিন তৈরি"
        subtitle="বাম পাশ থেকে বিষয় বেছে নিন, তারপর রুটিনের ঘরে চাপুন"
        actions={
          <>
            <Button size="sm" variant="outline">PDF প্রিন্ট</Button>
            <Button size="sm" variant="outline">AI দিয়ে স্বয়ংক্রিয় রুটিন</Button>
            <Button size="sm">প্রকাশ করুন</Button>
          </>
        }
      />
      <RoutineBuilder />
    </>
  );
}
