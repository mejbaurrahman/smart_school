import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { SCHOOL } from "@/lib/site";

export function Logo({ showTagline = true }: { showTagline?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 text-ink hover:text-ink">
      <span className="flex size-11 items-center justify-center rounded-xl bg-brand text-white">
        <Icon name="graduation" />
      </span>
      <span>
        <span className="block font-display text-[22px] font-extrabold leading-none">{SCHOOL.name}</span>
        {showTagline && <span className="mt-1 block text-[13px] text-muted">{SCHOOL.tagline}</span>}
      </span>
    </Link>
  );
}
