"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Callout, ClassTabs, Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { bnTime, PERIODS, ROUTINE_DAYS, subjectColor } from "@/lib/academic";
import { setSlot } from "@/lib/actions/routine";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";

type Subject = { id: string; name: string; color: number };
type Teacher = { id: string; name: string; subject: string | null };
type Slot = { day: number; period: number; subjectId: string; staffId: string | null };
type Busy = { day: number; period: number; staffId: string | null; classLevel: number; section: string };

const cols = "grid grid-cols-[90px_repeat(6,minmax(0,1fr))] gap-2";

export function RoutineBuilder({
  classLevel,
  section,
  sections,
  subjects,
  teachers,
  slots,
  busy,
}: {
  classLevel: number;
  section: string;
  sections: string[];
  subjects: Subject[];
  teachers: Teacher[];
  slots: Slot[];
  busy: Busy[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [pick, setPick] = useState<number | null>(subjects.length ? 0 : null);
  const [grid, setGrid] = useState<Slot[]>(slots);
  const [error, setError] = useState("");
  // Default teacher for each subject: whoever teaches that subject, editable below.
  const [teacherFor, setTeacherFor] = useState<Record<string, string>>(() =>
    Object.fromEntries(subjects.map((s) => [s.id, slots.find((x) => x.subjectId === s.id)?.staffId ?? teachers.find((t) => t.subject === s.name)?.id ?? ""])),
  );

  const at = (d: number, p: number) => grid.find((s) => s.day === d && s.period === p);
  const teacherName = (id: string | null) => teachers.find((t) => t.id === id)?.name ?? "";
  const clash = (s: Slot | undefined) => (s?.staffId ? busy.find((b) => b.day === s.day && b.period === s.period && b.staffId === s.staffId) : undefined);
  const clashes = grid.map((s) => ({ s, b: clash(s) })).filter((x) => x.b);

  function place(d: number, p: number) {
    const subj = pick === null ? null : subjects[pick];
    const staffId = subj ? teacherFor[subj.id] || null : null;
    setGrid((g) => [...g.filter((s) => !(s.day === d && s.period === p)), ...(subj ? [{ day: d, period: p, subjectId: subj.id, staffId }] : [])]);
    setError("");
    start(async () => {
      const r = await setSlot(classLevel, section, d, p, subj?.id ?? null, staffId);
      if (r.error) setError(r.error);
      router.refresh();
    });
  }

  const go = (cls: number, sec?: string) => router.push(`/admin/routine?class=${cls}${sec ? `&section=${encodeURIComponent(sec)}` : ""}`);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <ClassTabs labels={CLASS_LABELS} value={classLevel - 1} onChange={(i) => go(i + 1)} />
        {sections.length > 0 && (
          <div role="group" aria-label="শাখা" className="flex gap-1.5">
            {sections.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === section}
                onClick={() => go(classLevel, s)}
                className={cn("h-11 min-w-11 rounded-xl border px-3 font-bold", s === section ? "border-ink bg-ink text-white" : "border-line-strong bg-white")}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      {subjects.length === 0 ? (
        <Callout tone="warn">এই শ্রেণির জন্য কোনো বিষয় যোগ করা হয়নি। সুপার অ্যাডমিন “বিষয়” টেবিলে বিষয় যোগ করবেন।</Callout>
      ) : (
        <div className="flex flex-wrap items-start gap-5">
          <Panel className="flex flex-[1_1_240px] flex-col gap-2.5 p-5 print:hidden">
            <h2 className="text-lg">বিষয় ও শিক্ষক</h2>
            {subjects.map((s, i) => {
              const c = subjectColor(s.color);
              const load = grid.filter((x) => x.subjectId === s.id).length;
              return (
                <div key={s.id} className={cn("flex flex-col gap-1.5 rounded-xl border-2 px-3 py-2.5", pick === i ? "border-ink" : "border-transparent")} style={{ background: c.bg }}>
                  <button type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className="flex items-center gap-2.5 text-left font-sans">
                    <span className="flex-1 text-[15px] font-bold" style={{ color: c.fg }}>
                      {s.name}
                    </span>
                    <span className="text-xs text-body">{toBn(load)}টি</span>
                  </button>
                  <select
                    aria-label={`${s.name}: শিক্ষক`}
                    value={teacherFor[s.id] ?? ""}
                    onChange={(e) => setTeacherFor((t) => ({ ...t, [s.id]: e.target.value }))}
                    className="h-8 rounded-lg border border-white/60 bg-white/70 px-1.5 text-xs"
                  >
                    <option value="">— শিক্ষক —</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
            <button
              type="button"
              aria-pressed={pick === null}
              onClick={() => setPick(null)}
              className={cn("min-h-11 rounded-xl border border-dashed bg-white font-sans text-sm text-muted", pick === null ? "border-ink" : "border-dropzone")}
            >
              ঘর খালি করুন (মুছুন)
            </button>
          </Panel>

          <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-4">
            <Panel className="print-area overflow-x-auto p-5" aria-busy={pending}>
              <h2 className="mb-3 hidden text-lg print:block">
                {CLASS_LABELS[classLevel - 1]} শ্রেণি ({section}) — ক্লাস রুটিন
              </h2>
              <div className="flex min-w-[760px] flex-col gap-2" role="grid" aria-label={`${CLASS_LABELS[classLevel - 1]} (${section}) শ্রেণির রুটিন`}>
                <div className={cols} role="row">
                  <span />
                  {PERIODS.map(([n, t]) => (
                    <div key={n} role="columnheader" className="text-center text-[13px] text-muted">
                      <b className="text-sm text-ink">{n}</b>
                      <br />
                      {bnTime(t)}
                    </div>
                  ))}
                </div>
                {ROUTINE_DAYS.map((day, d) => (
                  <div key={day} className={cols} role="row">
                    <div role="rowheader" className="flex items-center font-display text-base font-bold">
                      {day}
                    </div>
                    {PERIODS.map(([pn], p) => {
                      const slot = at(d, p);
                      const subj = slot && subjects.find((x) => x.id === slot.subjectId);
                      const c = subj ? subjectColor(subj.color) : null;
                      const bad = clash(slot);
                      return (
                        <button
                          key={p}
                          type="button"
                          role="gridcell"
                          aria-label={`${day}, ${pn} পিরিয়ড: ${subj ? subj.name : "খালি"}${bad ? " — শিক্ষকের সময় সংঘর্ষ" : ""}`}
                          onClick={() => place(d, p)}
                          className={cn("flex h-16 flex-col items-center justify-center rounded-xl border-2 p-1 font-sans", bad ? "border-[#DC2626]" : "border-transparent")}
                          style={{ background: c ? c.bg : "#F6F7FB" }}
                        >
                          <span className="text-sm font-bold" style={{ color: c ? c.fg : "#9AA0B8" }}>
                            {subj ? subj.name : "+"}
                          </span>
                          <span className="text-[11px] text-body">{teacherName(slot?.staffId ?? null)}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </Panel>
            {error && <Callout tone="danger">{error}</Callout>}
            <div className="flex flex-wrap gap-4 print:hidden">
              {clashes.length > 0 ? (
                <Callout tone="warn" className="flex-[1_1_280px]">
                  <b>সংঘর্ষ:</b>{" "}
                  {clashes.map(({ s, b }) => `${ROUTINE_DAYS[s.day]} ${PERIODS[s.period][0]} পিরিয়ডে ${teacherName(s.staffId)} ${CLASS_LABELS[b!.classLevel - 1]} (${b!.section})-তেও ক্লাস নিচ্ছেন`).join("; ")}। অন্য শিক্ষক বা সময় বেছে নিন।
                </Callout>
              ) : (
                <Callout tone="success" className="flex-[1_1_280px]">
                  কোনো শিক্ষকের সময় সংঘর্ষ নেই।
                </Callout>
              )}
              <Callout tone="brand" className="flex-[1_1_280px]">
                প্রতিটি পরিবর্তন সাথে সাথে সংরক্ষিত হয় — শিক্ষক ও অভিভাবকের অ্যাপে আজকের ক্লাস এই রুটিন থেকে দেখায়।
              </Callout>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
