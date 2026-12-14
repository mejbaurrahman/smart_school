import type { Metadata } from "next";
import { RollCall } from "@/components/teacher/RollCall";

export const metadata: Metadata = { title: "হাজিরা নিন" };

export default function TeacherAttendancePage() {
  return <RollCall />;
}
