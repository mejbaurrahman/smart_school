"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { joinParts } from "@/lib/text";
import { NAV_LINKS } from "@/lib/site";
import { useSchool } from "@/components/school/SchoolProvider";
import { Container } from "./Container";
import { Logo } from "./Logo";

type NavLink = { href: string; label: string };

const HOME_LINKS: readonly NavLink[] = [
  { href: "/", label: "হোম" },
  { href: "/committee", label: "শিক্ষক ও কমিটি" },
  { href: "/#classes", label: "একাডেমিক" },
  { href: "/#result", label: "ফলাফল" },
  { href: "/#notice", label: "নোটিশ" },
  { href: "/fee", label: "ফি পরিশোধ" },
  { href: "/complaint", label: "অভিযোগ" },
];

function TopBar() {
  const SCHOOL = useSchool();
  return (
    <div className="bg-ink text-sm text-on-dark">
      <Container className="flex flex-wrap justify-between gap-2 py-2">
        <span>{joinParts([SCHOOL.eiin && `EIIN: ${SCHOOL.eiin}`, SCHOOL.established && `স্থাপিত: ${SCHOOL.established}`])}</span>
        <span>{joinParts([SCHOOL.phone && `ফোন: ${SCHOOL.phone}`, SCHOOL.email && `ইমেইল: ${SCHOOL.email}`])}</span>
      </Container>
    </div>
  );
}

/**
 * Website header.
 * - `home`: top info bar, home nav and the admission CTA (homepage).
 * - `page`: inner-page nav with login button.
 * - `minimal`: logo and a back link (focused flows like admission).
 */
export function SiteHeader({
  variant = "page",
  active,
}: {
  variant?: "home" | "page" | "minimal";
  active?: string;
}) {
  if (variant === "minimal") {
    return (
      <header className="border-b border-line bg-white">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-4">
          <Logo showTagline={false} />
          <Link href="/" className="font-semibold">
            ← হোমপেজে ফিরুন
          </Link>
        </Container>
      </header>
    );
  }

  const links: readonly NavLink[] = variant === "home" ? HOME_LINKS : NAV_LINKS;
  const current = active ?? (variant === "home" ? "/" : undefined);

  return (
    <>
      {variant === "home" && <TopBar />}
      <header className="border-b border-line bg-white">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
          <Logo />
          <nav aria-label="প্রধান মেনু" className="flex flex-wrap gap-x-6 gap-y-2 text-base font-medium">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={l.href === current ? "page" : undefined}
                className={cn(l.href === current ? "text-brand" : "text-ink hover:text-brand")}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex gap-3">
            <ButtonLink href="/login" variant="outline">
              লগইন
            </ButtonLink>
            {variant === "home" && <ButtonLink href="/admission">ভর্তি আবেদন</ButtonLink>}
          </div>
        </Container>
      </header>
    </>
  );
}
