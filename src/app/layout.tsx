import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import type { CSSProperties } from "react";
import { SchoolProvider } from "@/components/school/SchoolProvider";
import { getSchool, toPublic } from "@/lib/tenant";
import { DEFAULT_BRAND, FALLBACK_SCHOOL } from "@/lib/tenant-types";
import "./globals.css";

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-anek-bangla",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
});

export async function generateMetadata(): Promise<Metadata> {
  const school = await getSchool();
  const name = school?.name ?? FALLBACK_SCHOOL.name;
  return {
    title: { default: name, template: `%s — ${name}` },
    description: "ভর্তি থেকে ফলাফল, হাজিরা থেকে ফি — স্কুলের সব কাজ এক প্ল্যাটফর্মে।",
  };
}

/** Derive the brand shades from a school's colour (the default palette is kept exact). */
function brandVars(color: string): CSSProperties | undefined {
  if (!/^#[0-9a-f]{6}$/i.test(color) || color.toUpperCase() === DEFAULT_BRAND) return undefined;
  return {
    "--color-brand": color,
    "--color-brand-strong": `color-mix(in oklab, ${color} 85%, black)`,
    "--color-brand-deep": `color-mix(in oklab, ${color} 60%, black)`,
    "--color-brand-soft": `color-mix(in oklab, ${color} 8%, white)`,
    "--color-brand-tint": `color-mix(in oklab, ${color} 15%, white)`,
  } as CSSProperties;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const school = await getSchool();
  const pub = school ? toPublic(school) : FALLBACK_SCHOOL;
  return (
    <html lang="bn" className={`${anekBangla.variable} ${hindSiliguri.variable}`} style={brandVars(pub.brandColor)}>
      <body className="min-h-screen">
        <SchoolProvider school={pub}>{children}</SchoolProvider>
      </body>
    </html>
  );
}
