"use client";

import { useState } from "react";
import { Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { toBn } from "@/lib/bn";

const SEVENTH = { bg: "#E0E7FF", fg: "#3730A3", label: "৭ম" };
const EIGHTH = { bg: "#FEF3C7", fg: "#92400E", label: "৮ম" };

/** Seat order from the design: true = 7th grader, false = 8th grader. */
const DESIGN_ORDER = [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1].map(Boolean);

function numberSeats(order: boolean[]) {
  let a = 0;
  let b = 0;
  return order.map((is7) => (is7 ? { ...SEVENTH, n: ++a } : { ...EIGHTH, n: ++b }));
}

export function SeatPlan() {
  const [order, setOrder] = useState(DESIGN_ORDER);
  const seats = numberSeats(order);
  return (
    <Panel className="flex flex-[1_1_360px] flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl">সিট প্ল্যান — কক্ষ ২০৪</h2>
        <Button
          variant="outline"
          className="min-h-10 rounded-[10px] px-3"
          // Alternate classes on every seat so no two neighbours share a class.
          onClick={() => setOrder(order.map((_, i) => (Math.floor(i / 4) + i) % 2 === 0))}
        >
          স্বয়ংক্রিয় সাজান
        </Button>
      </div>
      <div className="rounded-lg bg-canvas py-1.5 text-center text-xs text-muted">বোর্ড / পরিদর্শকের টেবিল</div>
      <ol className="m-0 grid list-none grid-cols-4 gap-2 p-0">
        {seats.map((s, i) => (
          <li
            key={i}
            className="flex h-10 items-center justify-center rounded-lg text-xs font-bold"
            style={{ background: s.bg, color: s.fg }}
          >
            {s.label}-{toBn(s.n)}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3.5 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px]" style={{ background: SEVENTH.bg }} />
          ৭ম শ্রেণি
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px]" style={{ background: EIGHTH.bg }} />
          ৮ম শ্রেণি
        </span>
        <span>পাশাপাশি দুই শ্রেণি — নকল প্রতিরোধে</span>
      </div>
    </Panel>
  );
}
