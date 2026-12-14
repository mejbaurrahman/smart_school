import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { HomeworkForm } from "@/components/teacher/HomeworkForm";

export const metadata: Metadata = { title: "নতুন হোমওয়ার্ক" };

export default function HomeworkPage() {
  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/teacher" title="নতুন হোমওয়ার্ক" size={20} />
      <HomeworkForm />
    </ScreenBody>
  );
}
