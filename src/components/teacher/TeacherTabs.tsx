import { TabBar } from "@/components/mobile/Shell";
import { TEACHER_TABS } from "./data";

export function TeacherTabs({ active }: { active: string }) {
  return <TabBar label="শিক্ষক অ্যাপ মেনু" items={TEACHER_TABS} active={active} activeClass="text-teacher" />;
}
