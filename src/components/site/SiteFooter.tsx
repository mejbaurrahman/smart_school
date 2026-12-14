"use client";

import Link from "next/link";
import { PORTAL_LINKS } from "@/lib/site";
import { useSchool } from "@/components/school/SchoolProvider";
import { joinParts } from "@/lib/text";
import { Container } from "./Container";

function FullFooter() {
  const SCHOOL = useSchool();
  return (
    <footer className="border-t border-line bg-white">
      <Container className="flex flex-wrap justify-between gap-10 py-12 text-[15px] text-muted">
        <div className="flex-[1_1_280px]">
          <div className="font-display text-[22px] font-extrabold text-ink">{SCHOOL.name}</div>
          <p className="leading-relaxed">
            {SCHOOL.address}
            {SCHOOL.address && SCHOOL.area && <br />}
            {SCHOOL.area}
          </p>
        </div>
        <nav aria-label="দ্রুত লিংক" className="flex flex-col gap-2">
          <b className="text-ink">দ্রুত লিংক</b>
          <Link href="/admission">ভর্তি তথ্য</Link>
          <Link href="#">একাডেমিক ক্যালেন্ডার</Link>
          <Link href="/committee">শিক্ষকবৃন্দ ও কমিটি</Link>
          <Link href="/fee">অনলাইনে ফি পরিশোধ</Link>
          <Link href="/complaint">অভিযোগ জানান</Link>
        </nav>
        <nav aria-label="পোর্টাল" className="flex flex-col gap-2">
          <b className="text-ink">পোর্টাল</b>
          <Link href={PORTAL_LINKS.admin}>অ্যাডমিন লগইন</Link>
          <Link href={PORTAL_LINKS.teacher}>শিক্ষক লগইন</Link>
          <Link href={PORTAL_LINKS.parentApp}>অভিভাবক লগইন</Link>
        </nav>
      </Container>
    </footer>
  );
}

function CompactFooter() {
  const SCHOOL = useSchool();
  return (
    <footer className="mt-6 bg-ink text-on-dark">
      <Container className="flex flex-wrap justify-between gap-6 py-8 text-[15px]">
        <span>
          <b className="font-display text-white">{SCHOOL.name}</b>
          {SCHOOL.address && ` · ${SCHOOL.address}`}
        </span>
        <span>{joinParts([SCHOOL.phone && `ফোন: ${SCHOOL.phone}`, SCHOOL.email && `ইমেইল: ${SCHOOL.email}`])}</span>
      </Container>
    </footer>
  );
}

export function SiteFooter({ variant = "compact" }: { variant?: "full" | "compact" }) {
  return variant === "full" ? <FullFooter /> : <CompactFooter />;
}
