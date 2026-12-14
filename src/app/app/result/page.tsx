import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { ParentTabs } from "@/components/parent/ParentTabs";
import { ResultView } from "@/components/parent/ResultView";

export const metadata: Metadata = { title: "ফলাফল" };

export default function ResultPage() {
  return (
    <>
      <ScreenBody>
        <ScreenTitle back="/app" title="ফলাফল" />
        <ResultView />
      </ScreenBody>
      <ParentTabs active="/app/result" />
    </>
  );
}
