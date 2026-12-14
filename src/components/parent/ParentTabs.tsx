import { TabBar } from "@/components/mobile/Shell";
import { PARENT_TABS } from "./nav";

export function ParentTabs({ active }: { active: string }) {
  return <TabBar label="অ্যাপ মেনু" items={PARENT_TABS} active={active} />;
}
