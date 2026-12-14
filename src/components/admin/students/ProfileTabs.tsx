import { ProgressBar } from "@/components/admin/ui";
import { grade } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import type { SubjectResult } from "@/lib/data/results";

/** Subject-wise result of the student's latest exam. */
export function ProfileTabs({ title, subjects }: { title: string | null; subjects: SubjectResult[] }) {
  return (
    <div className="flex flex-col gap-[18px]">
      <h2 className="text-xl">{title ? `ফলাফল — ${title}` : "ফলাফল"}</h2>
      {subjects.length === 0 ? (
        <p className="m-0 text-muted">এখনো কোনো পরীক্ষার নম্বর নেই।</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {subjects.map((s) => {
            const g = grade(s.pct);
            return (
              <li key={s.subject} className="flex items-center gap-3.5">
                <span className="w-[180px] shrink-0 text-[15px]">{s.subject}</span>
                <div className="flex-1">
                  <ProgressBar value={s.pct} label={s.subject} thickness={10} />
                </div>
                <span className="w-10 text-right font-bold">{toBn(s.total)}</span>
                <span className="w-10 rounded-lg py-0.5 text-center text-sm font-bold" style={{ background: g.bg, color: g.fg }}>
                  {g.g}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
