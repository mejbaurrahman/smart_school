import type { Metadata } from "next";
import { MCard, MCardTitle, MiniStat, ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { toBn } from "@/lib/bn";

export const metadata: Metadata = { title: "হাজিরা" };

const WEEKDAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"];
const LOOK = {
  present: { bg: "#DCFCE7", fg: "#166534", label: "উপস্থিত" },
  absent: { bg: "#FEE2E2", fg: "#991B1B", label: "অনুপস্থিত" },
  late: { bg: "#FEF3C7", fg: "#92400E", label: "দেরিতে" },
  off: { bg: "#E6E8F2", fg: "#5B6280", label: "ছুটি" },
  future: { bg: "transparent", fg: "#101935", label: "" },
} as const;

// Sample month: December 2026 starts on a Tuesday (3 blanks from Saturday); today is the 12th.
const TODAY = 12;
function dayKind(d: number): keyof typeof LOOK {
  if ([4, 11, 18, 25].includes(d) || d === 16) return "off";
  if (d > TODAY) return "future";
  if (d === 7) return "absent";
  if (d === 9) return "late";
  return "present";
}

export default function AttendancePage() {
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <ScreenBody>
      <ScreenTitle back="/app" title="হাজিরা" />

      <div className="grid grid-cols-3 gap-2.5">
        <MiniStat value="৮" label="উপস্থিত" color="#15803D" />
        <MiniStat value="১" label="অনুপস্থিত" color="#B91C1C" />
        <MiniStat value="১" label="দেরিতে" color="#B45309" />
      </div>

      <MCard>
        <div className="flex items-center justify-between">
          <button type="button" disabled aria-label="আগের মাস" className="size-11 rounded-xl border border-line bg-white text-lg disabled:cursor-not-allowed disabled:opacity-50">
            ‹
          </button>
          <h2 className="text-lg font-bold">ডিসেম্বর ২০২৬</h2>
          <button type="button" disabled aria-label="পরের মাস" className="size-11 rounded-xl border border-line bg-white text-lg disabled:cursor-not-allowed disabled:opacity-50">
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-1" aria-label="ডিসেম্বরের হাজিরা">
          {[0, 1, 2].map((b) => (
            <li key={`b${b}`} aria-hidden="true" />
          ))}
          {days.map((d) => {
            const k = dayKind(d);
            const look = LOOK[k];
            return (
              <li
                key={d}
                aria-label={`${toBn(d)} ডিসেম্বর${look.label ? `: ${look.label}` : ""}${d === TODAY ? " (আজ)" : ""}`}
                aria-current={d === TODAY ? "date" : undefined}
                className="box-border flex h-10 items-center justify-center rounded-[10px] text-sm font-semibold"
                style={{ background: look.bg, color: look.fg, border: d === TODAY ? "2px solid #4F46E5" : 0 }}
              >
                {toBn(d)}
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap gap-3 text-xs text-muted">
          {(["present", "absent", "late", "off"] as const).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: LOOK[k].bg }} />
              {LOOK[k].label}
            </span>
          ))}
        </div>
      </MCard>

      <MCard className="gap-2.5">
        <MCardTitle>আজকের এন্ট্রি</MCardTitle>
        <div className="flex justify-between text-[15px]">
          <span>স্কুলে প্রবেশ (ফিঙ্গারপ্রিন্ট)</span>
          <b>৭:৫২</b>
        </div>
        <div className="flex justify-between text-[15px]">
          <span>স্কুল থেকে বের হওয়া</span>
          <b className="text-muted">—</b>
        </div>
      </MCard>
    </ScreenBody>
  );
}
