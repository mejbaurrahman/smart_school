"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Initial, Pager, Panel, Table, Th } from "@/components/admin/ui";
import { TextField } from "@/components/ui/Field";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import type { FeeStatus, StudentRow } from "@/lib/data/students";
import { FEE_STATUS } from "../sample-data";

const FEE_FILTERS: { label: string; value: FeeStatus | "all" }[] = [
  { label: "সব", value: "all" },
  { label: "পরিশোধিত", value: "paid" },
  { label: "আংশিক", value: "partial" },
  { label: "বকেয়া", value: "due" },
];
const PAGE = 25;

const selectCls =
  "box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 font-sans text-[15px] font-normal text-ink";

export function StudentTable({ students, initialQuery = "" }: { students: StudentRow[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [fee, setFee] = useState<FeeStatus | "all">("all");
  const [cls, setCls] = useState(0);
  const [section, setSection] = useState("");
  const [page, setPage] = useState(0);

  const sections = useMemo(() => [...new Set(students.map((s) => s.section))].sort(), [students]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter(
      (s) =>
        (fee === "all" || s.fee === fee) &&
        (!cls || s.classLevel === cls) &&
        (!section || s.section === section) &&
        (!q || s.name.toLowerCase().includes(q) || toBn(s.roll ?? "").includes(q) || String(s.roll ?? "") === q || s.code.toLowerCase().includes(q)),
    );
  }, [students, query, fee, cls, section]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = rows.slice(current * PAGE, current * PAGE + PAGE);
  const reset = () => setPage(0);

  return (
    <Panel className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-end gap-3">
        <TextField
          compact
          label="খুঁজুন"
          placeholder="নাম, রোল বা আইডি"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            reset();
          }}
          className="flex-[2_1_260px]"
        />
        <label className="flex min-w-0 flex-[1_1_140px] flex-col gap-1.5 text-sm font-semibold text-body">
          শ্রেণি
          <select value={cls} onChange={(e) => (setCls(Number(e.target.value)), reset())} className={selectCls}>
            <option value={0}>সব শ্রেণি</option>
            {CLASS_LABELS.map((l, i) => (
              <option key={l} value={i + 1}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-[1_1_120px] flex-col gap-1.5 text-sm font-semibold text-body">
          শাখা
          <select value={section} onChange={(e) => (setSection(e.target.value), reset())} className={selectCls}>
            <option value="">সব শাখা</option>
            {sections.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5 text-sm font-semibold text-body">
          ফি অবস্থা
          <select value={fee} onChange={(e) => (setFee(e.target.value as FeeStatus | "all"), reset())} className={selectCls}>
            {FEE_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Table minWidth={820}>
        <thead>
          <tr>
            <Th className="w-[7%]">রোল</Th>
            <Th className="w-[27%]">নাম</Th>
            <Th className="w-[11%]">শ্রেণি</Th>
            <Th className="w-[17%]">অভিভাবকের মোবাইল</Th>
            <Th className="w-[11%] text-right">উপস্থিতি</Th>
            <Th className="w-[13%]">ফি</Th>
            <Th className="w-[14%]">
              <span className="sr-only">প্রোফাইল</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {shown.map((s) => (
            <tr key={s.id}>
              <td className="font-semibold text-muted">{s.roll === null ? "—" : toBn(String(s.roll).padStart(2, "0"))}</td>
              <th scope="row">
                <div className="flex items-center gap-2.5">
                  <Initial>{Array.from(s.name)[0]}</Initial>
                  <span className="font-semibold">{s.name}</span>
                </div>
              </th>
              <td>
                {CLASS_LABELS[s.classLevel - 1] ?? toBn(s.classLevel)} ({s.section})
              </td>
              <td>{s.guardianPhone ?? "—"}</td>
              <td className={cn("text-right! font-semibold", s.attendance !== null && s.attendance < 85 ? "text-[#B45309]" : "text-ink")}>
                {s.attendance === null ? "—" : `${toBn(s.attendance)}%`}
              </td>
              <td>{s.fee ? <Badge tone={FEE_STATUS[s.fee].tone}>{FEE_STATUS[s.fee].label}</Badge> : <span className="text-muted">—</span>}</td>
              <td className="text-right!">
                <Link href={`/admin/students/${encodeURIComponent(s.code)}`} className="font-semibold">
                  প্রোফাইল →
                </Link>
              </td>
            </tr>
          ))}
          {shown.length === 0 && (
            <tr>
              <td colSpan={7} className="py-8! text-center! text-muted">
                কোনো শিক্ষার্থী পাওয়া যায়নি
              </td>
            </tr>
          )}
        </tbody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>
          {toBn(rows.length)} জনের মধ্যে {toBn(shown.length)} জন দেখানো হচ্ছে
        </span>
        {pages > 1 && <Pager pages={pages} current={current} onChange={setPage} />}
      </div>
    </Panel>
  );
}
