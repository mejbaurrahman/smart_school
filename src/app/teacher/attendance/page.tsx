import type { Metadata } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { RollCall } from "@/components/teacher/RollCall";
import { db, schema } from "@/db";
import { bnLongDate, todayISO } from "@/lib/dates";
import { roster, teacherContext, teachingLoad } from "@/lib/data/teacher";

export const metadata: Metadata = { title: "হাজিরা নিন" };

const csLabel = (c: number, s: string) => `${CLASS_LABELS[c - 1]} (${s})`;

export default async function TeacherAttendancePage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { me } = await teacherContext("/teacher/attendance");
  const { load } = await teachingLoad(me?.id ?? null);
  const { c } = await searchParams;
  const cur = load.find((l) => `${l.classLevel}|${l.section}` === c) ?? load[0];
  if (!cur) {
    return (
      <ScreenBody>
        <ScreenTitle back="/teacher" title="হাজিরা নিন" />
        <p className="text-[15px] text-muted">কোনো শ্রেণি পাওয়া যায়নি।</p>
      </ScreenBody>
    );
  }
  const day = todayISO();
  const students = await roster(cur);
  const marks = students.length
    ? await db
        .select({ studentId: schema.attendance.studentId, status: schema.attendance.status })
        .from(schema.attendance)
        .where(and(eq(schema.attendance.day, day), inArray(schema.attendance.studentId, students.map((s) => s.id))))
    : [];
  const status = new Map(marks.map((m) => [m.studentId, m.status]));

  return (
    <RollCall
      key={`${cur.classLevel}|${cur.section}`}
      classLevel={cur.classLevel}
      section={cur.section}
      label={csLabel(cur.classLevel, cur.section)}
      day={day}
      dayLabel={bnLongDate(day)}
      students={students.map((s) => ({ ...s, status: status.get(s.id) ?? null }))}
      sections={load.map((l) => ({ key: `${l.classLevel}|${l.section}`, label: csLabel(l.classLevel, l.section), href: `/teacher/attendance?c=${encodeURIComponent(`${l.classLevel}|${l.section}`)}` }))}
    />
  );
}
