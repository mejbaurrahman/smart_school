import type { Metadata } from "next";
import { ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { CLASS_LABELS } from "@/components/home/data";
import { HomeworkForm } from "@/components/teacher/HomeworkForm";
import { bnDate } from "@/lib/dates";
import { subjectsFor } from "@/lib/data/exams";
import { myHomework, teacherContext, teachingLoad } from "@/lib/data/teacher";

export const metadata: Metadata = { title: "নতুন হোমওয়ার্ক" };

export default async function HomeworkPage() {
  const { me } = await teacherContext("/teacher/homework");
  const [{ load, open }, past] = await Promise.all([teachingLoad(me?.id ?? null), me ? myHomework(me.id) : Promise.resolve([])]);
  const classes = await Promise.all(
    load.map(async (l) => ({
      key: `${l.classLevel}|${l.section}`,
      label: `${CLASS_LABELS[l.classLevel - 1]} (${l.section})`,
      subjects: open ? (await subjectsFor(l.classLevel)).map((s) => s.name) : l.subjects,
    })),
  );
  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/teacher" title="নতুন হোমওয়ার্ক" size={20} />
      <HomeworkForm classes={classes} />
      {past.length > 0 && (
        <section className="flex flex-col gap-2.5 rounded-[20px] bg-white p-4">
          <h2 className="text-base font-bold">আগের হোমওয়ার্ক</h2>
          <ul className="flex flex-col">
            {past.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-2 border-b border-divider py-2 text-sm last:border-0">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{h.title}</span>
                  <span className="text-xs text-muted">
                    {CLASS_LABELS[h.classLevel - 1]} ({h.section}) · {h.subject}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted">{h.dueAt ? `জমা ${bnDate(h.dueAt, false)}` : bnDate(h.createdAt, false)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ScreenBody>
  );
}
