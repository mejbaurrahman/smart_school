import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { AppFeePay } from "@/components/parent/AppFeePay";
import { ParentTabs } from "@/components/parent/ParentTabs";

export const metadata: Metadata = { title: "ফি পেমেন্ট" };

export default function AppFeePage() {
  return (
    <>
      <ScreenBody>
        <ScreenTitle back="/app" title="ফি পেমেন্ট" />
        <AppFeePay />
      </ScreenBody>
      <ParentTabs active="/app/fee" />
    </>
  );
}
