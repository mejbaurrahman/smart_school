"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** School dropdown that updates the `school` query parameter. */
export function SchoolFilter({ schools, value }: { schools: { id: string; name: string }[]; value?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-body">
      স্কুল
      <select
        value={value ?? ""}
        onChange={(e) => {
          const p = new URLSearchParams(params);
          if (e.target.value) p.set("school", e.target.value);
          else p.delete("school");
          p.delete("page");
          router.push(`${pathname}?${p}`);
        }}
        className="min-h-[46px] rounded-xl border border-line-strong bg-white px-3 text-[15px] font-normal"
      >
        <option value="">সব স্কুল</option>
        {schools.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
