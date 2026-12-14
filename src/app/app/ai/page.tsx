import type { Metadata } from "next";
import { BackLink } from "@/components/mobile/Shell";
import { AiChat } from "@/components/parent/AiChat";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "AI পড়া সহায়ক" };

export default function AiPage() {
  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-white px-4 pt-11 pb-3">
        <BackLink href="/app" onCanvas={false} />
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
          <Icon name="sparkle" size={22} />
        </span>
        <div>
          <h1 className="text-lg font-bold">AI পড়া সহায়ক</h1>
          <div className="text-xs text-muted">নমুনা — AI সেবা এখনো যুক্ত হয়নি</div>
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        <AiChat />
      </main>
    </>
  );
}
