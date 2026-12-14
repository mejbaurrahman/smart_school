"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Initial, Pager, Panel, Table, Th } from "@/components/admin/ui";
import { SelectField, TextField } from "@/components/ui/Field";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import { cn } from "@/lib/cn";
import { FEE_STATUS, STUDENTS, type FeeStatus } from "../sample-data";

const FEE_FILTERS: { label: string; value: FeeStatus | "all" }[] = [
  { label: "সব", value: "all" },
  { label: "পরিশোধিত", value: "paid" },
  { label: "আংশিক", value: "partial" },
  { label: "বকেয়া", value: "due" },
];

export function StudentTable({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [fee, setFee] = useState<FeeStatus | "all">("all");
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STUDENTS.filter(
      (s) =>
        (fee === "all" || s.fee === fee) &&
        (!q || s.name.includes(q) || s.roll.includes(q) || s.id.toLowerCase().includes(q)),
    );
  }, [query, fee]);

  return (
    <Panel className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-end gap-3">
        <TextField
          compact
          label="খুঁজুন"
          placeholder="নাম, রোল বা আইডি"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-[2_1_260px]"
        />
        <SelectField compact label="শ্রেণি" defaultValue="৭ম" options={CLASS_LABELS} className="flex-[1_1_140px]" />
        <SelectField compact label="শাখা" options={["ক", "খ", "গ"]} className="flex-[1_1_120px]" />
        <label className="flex min-w-0 flex-[1_1_160px] flex-col gap-1.5 text-sm font-semibold text-body">
          ফি অবস্থা
          <select
            value={fee}
            onChange={(e) => setFee(e.target.value as FeeStatus | "all")}
            className="box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 font-sans text-[15px] font-normal text-ink"
          >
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
          {rows.map((s) => (
            <tr key={s.id}>
              <td className="font-semibold text-muted">{s.roll}</td>
              <th scope="row">
                <div className="flex items-center gap-2.5">
                  <Initial>{Array.from(s.name)[0]}</Initial>
                  <span className="font-semibold">{s.name}</span>
                </div>
              </th>
              <td>
                {s.cls} ({s.section})
              </td>
              <td>{s.guardianPhone}</td>
              <td className={cn("text-right! font-semibold", s.attendance < 85 ? "text-[#B45309]" : "text-ink")}>
                {toBn(s.attendance)}%
              </td>
              <td>
                <Badge tone={FEE_STATUS[s.fee].tone}>{FEE_STATUS[s.fee].label}</Badge>
              </td>
              <td className="text-right!">
                <Link href={`/admin/students/${s.id}`} className="font-semibold">
                  প্রোফাইল →
                </Link>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="py-8! text-center! text-muted">
                কোনো শিক্ষার্থী পাওয়া যায়নি
              </td>
            </tr>
          )}
        </tbody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>৪২ জনের মধ্যে {toBn(rows.length)} জন দেখানো হচ্ছে</span>
        <Pager pages={6} current={page} onChange={setPage} />
      </div>
    </Panel>
  );
}
