import Link from "next/link";
import { Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { subjectColor } from "@/lib/academic";
import { toBn } from "@/lib/bn";
import type { Seat } from "@/lib/data/exams";

/** One room's automatic seat plan; neighbouring seats alternate between two classes. */
export function SeatPlan({ examId, rooms, current }: { examId: string; rooms: { id: string; name: string; seats: Seat[] }[]; current: number }) {
  const room = rooms[current];
  const classes = room ? [...new Set(room.seats.map((s) => s.classLevel))] : [];
  return (
    <Panel className="flex flex-[1_1_360px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">সিট প্ল্যান{room ? ` — ${room.name}` : ""}</h2>
        {rooms.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {rooms.map((r, i) => (
              <Link
                key={r.id}
                href={`/admin/exams?exam=${examId}&room=${i}`}
                aria-current={i === current ? "true" : undefined}
                className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${i === current ? "border-brand bg-brand text-white hover:text-white" : "border-line-strong text-ink"}`}
              >
                {r.name}
              </Link>
            ))}
          </div>
        )}
      </div>
      {!room ? (
        <p className="text-sm text-muted">পরীক্ষার কক্ষ যোগ করলে সিট প্ল্যান নিজে থেকে তৈরি হবে।</p>
      ) : (
        <>
          <div className="rounded-lg bg-canvas py-1.5 text-center text-xs text-muted">বোর্ড / পরিদর্শকের টেবিল</div>
          <ol className="m-0 grid list-none grid-cols-4 gap-2 p-0">
            {room.seats.map((s, i) => {
              const c = subjectColor(s.classLevel);
              return (
                <li key={i} className="flex h-10 items-center justify-center rounded-lg text-xs font-bold" style={{ background: c.bg, color: c.fg }}>
                  {CLASS_LABELS[s.classLevel - 1]}-{toBn(s.n)}
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap gap-3.5 text-xs text-muted">
            {classes.map((cl) => (
              <span key={cl} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px]" style={{ background: subjectColor(cl).bg }} />
                {CLASS_LABELS[cl - 1]} শ্রেণি
              </span>
            ))}
            {classes.length > 1 && <span>পাশাপাশি দুই শ্রেণি — নকল প্রতিরোধে</span>}
          </div>
        </>
      )}
    </Panel>
  );
}
