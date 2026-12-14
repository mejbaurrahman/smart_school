"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Panel, PanelTitle, Table, Th, type Tone } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

const ISSUED: { book: string; author: string; student: string; issued: string; due: string; tone: Tone; status: string }[] = [
  { book: "হাজার বছর ধরে", author: "জহির রায়হান", student: "রাফি আহমেদ (৭ম)", issued: "০৫ ডিসে", due: "১৯ ডিসে", tone: "success", status: "সময় আছে" },
  { book: "ঠাকুরমার ঝুলি", author: "দক্ষিণারঞ্জন মিত্র মজুমদার", student: "নাফিসা আক্তার (৪র্থ)", issued: "২৮ নভে", due: "১২ ডিসে", tone: "warn", status: "আজ ফেরত" },
  { book: "বিজ্ঞানের মজার খেলা", author: "[লেখক]", student: "তাহমিদ রহমান (৮ম)", issued: "১৮ নভে", due: "০২ ডিসে", tone: "danger", status: "১০ দিন দেরি" },
  { book: "আমার বন্ধু রাশেদ", author: "মুহম্মদ জাফর ইকবাল", student: "সাদিয়া ইসলাম (৬ষ্ঠ)", issued: "০৮ ডিসে", due: "২২ ডিসে", tone: "success", status: "সময় আছে" },
  { book: "The Jungle Book", author: "Rudyard Kipling", student: "মাহির চৌধুরী (৯ম)", issued: "২৫ নভে", due: "০৯ ডিসে", tone: "danger", status: "৩ দিন দেরি" },
];

export function IssuedBooks() {
  const [returned, setReturned] = useState<Set<string>>(new Set());
  return (
    <Panel className="flex flex-col">
      <PanelTitle action={<Link href="#" className="text-[15px] font-semibold">সব দেখুন</Link>}>ইস্যু করা বই</PanelTitle>
      <Table minWidth={760}>
        <thead>
          <tr>
            <Th className="w-[28%]">বই</Th>
            <Th className="w-[22%]">শিক্ষার্থী</Th>
            <Th className="w-[11%]">ইস্যু</Th>
            <Th className="w-[11%]">ফেরত</Th>
            <Th className="w-[14%]">অবস্থা</Th>
            <Th className="w-[14%]"><span className="sr-only">কাজ</span></Th>
          </tr>
        </thead>
        <tbody>
          {ISSUED.map((b) => {
            const done = returned.has(b.book);
            return (
              <tr key={b.book}>
                <th scope="row">
                  <div className="font-semibold">{b.book}</div>
                  <div className="text-[13px] font-normal text-muted">{b.author}</div>
                </th>
                <td>{b.student}</td>
                <td>{b.issued}</td>
                <td>{b.due}</td>
                <td>{done ? <Badge tone="neutral">ফেরত হয়েছে</Badge> : <Badge tone={b.tone}>{b.status}</Badge>}</td>
                <td className="text-right!">
                  <Button
                    variant="outline"
                    className="min-h-9 rounded-[10px] px-3 text-[13px]"
                    disabled={done}
                    onClick={() => setReturned((r) => new Set(r).add(b.book))}
                  >
                    ফেরত নিন
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Panel>
  );
}
