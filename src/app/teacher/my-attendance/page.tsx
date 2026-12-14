import type { Metadata } from "next";
import { MiniStat, ScreenBody, ScreenTitle } from "@/components/mobile/Shell";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "আমার হাজিরা" };

const G = "#166534";
const Y = "#B45309";
const DAYS = [
  { d: "১৩ ডিসে, রবি", i: "৭:৩৮", o: "—", s: "চলছে", c: "#0F766E" },
  { d: "১২ ডিসে, শনি", i: "৭:৪১", o: "২:১০", s: "সময়মতো", c: G },
  { d: "১০ ডিসে, বৃহঃ", i: "৭:৫৫", o: "২:০৫", s: "সময়মতো", c: G },
  { d: "০৯ ডিসে, বুধ", i: "৮:০৯", o: "২:১৫", s: "দেরিতে", c: Y },
  { d: "০৮ ডিসে, মঙ্গল", i: "৭:৪৪", o: "২:০২", s: "সময়মতো", c: G },
  { d: "০৭ ডিসে, সোম", i: "৭:৫০", o: "২:০৮", s: "সময়মতো", c: G },
  { d: "০৬ ডিসে, রবি", i: "৭:৩৯", o: "২:১২", s: "সময়মতো", c: G },
];

export default function MyAttendancePage() {
  return (
    <ScreenBody className="gap-3.5">
      <ScreenTitle back="/teacher" title="আমার হাজিরা" size={20} />

      <section className="flex items-center gap-4 rounded-[22px] bg-teacher p-[18px] text-white">
        <span className="flex size-[60px] shrink-0 items-center justify-center rounded-[18px] bg-white/15">
          <Icon name="thumbprint" size={34} strokeWidth={1.6} />
        </span>
        <div className="flex-1">
          <div className="text-[13px] text-teacher-soft">আজ · ফিঙ্গারপ্রিন্ট (শিক্ষক কক্ষ)</div>
          <div className="font-display text-2xl font-extrabold">প্রবেশ ৭:৩৮</div>
          <div className="text-[13px] text-teacher-soft">প্রস্থান এখনো রেকর্ড হয়নি</div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        <MiniStat value="১০" label="উপস্থিত দিন" color="#166534" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
        <MiniStat value="১" label="দেরিতে" color="#B45309" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
        <MiniStat value="৬৮ ঘ." label="এ মাসে কর্মঘণ্টা" className="p-3 [&>div:first-child]:text-[22px] [&>div:last-child]:text-xs" />
      </div>

      <div className="rounded-[20px] bg-white px-4 py-1.5">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">এ মাসের প্রবেশ ও প্রস্থান</caption>
          <thead>
            <tr className="border-b border-divider text-left text-xs font-semibold text-muted">
              <th className="py-2.5 font-semibold">তারিখ</th>
              <th className="w-16 py-2.5 font-semibold">প্রবেশ</th>
              <th className="w-16 py-2.5 font-semibold">প্রস্থান</th>
              <th className="w-16 py-2.5 text-right font-semibold">অবস্থা</th>
            </tr>
          </thead>
          <tbody>
            {DAYS.map((d) => (
              <tr key={d.d} className="border-b border-divider last:border-0">
                <td className="py-2.5 font-semibold">{d.d}</td>
                <td className="py-2.5">{d.i}</td>
                <td className="py-2.5">{d.o}</td>
                <td className="py-2.5 text-right text-xs font-bold" style={{ color: d.c }}>
                  {d.s}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <a
        href="#"
        className="flex h-[52px] shrink-0 items-center justify-center rounded-[14px] border border-line-strong bg-white font-semibold text-ink hover:text-ink"
      >
        ছুটির আবেদন করুন
      </a>
    </ScreenBody>
  );
}
