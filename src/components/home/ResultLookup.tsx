"use client";

import { PORTAL_LINKS } from "@/lib/site";
import { useRouter } from "next/navigation";
import { CLASS_LABELS } from "./data";

const control =
  "h-12 w-full rounded-xl border-0 bg-white px-3 font-sans text-[15px] text-ink outline-none focus:ring-2 focus:ring-accent";

export function ResultLookup() {
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`${PORTAL_LINKS.parentApp}/result`);
      }}
      className="flex flex-col gap-[18px]"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          শ্রেণি
          <select className={control} defaultValue="৭ম শ্রেণি">
            {CLASS_LABELS.map((c) => (
              <option key={c}>{c} শ্রেণি</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          পরীক্ষা
          <select className={control}>
            <option>বার্ষিক পরীক্ষা</option>
            <option>অর্ধবার্ষিক পরীক্ষা</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          রোল নম্বর
          <input className={control} placeholder="যেমন: ১২" inputMode="numeric" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          সাল
          <select className={control}>
            <option>২০২৬</option>
            <option>২০২৫</option>
          </select>
        </label>
      </div>
      <button
        type="submit"
        className="self-start rounded-xl bg-accent px-[26px] py-3.5 font-sans font-bold text-ink hover:bg-[#e8930a]"
      >
        ফলাফল দেখুন
      </button>
    </form>
  );
}
