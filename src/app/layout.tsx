import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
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

export const metadata: Metadata = {
  title: { default: "স্মার্ট স্কুল", template: "%s — স্মার্ট স্কুল" },
  description: "ভর্তি থেকে ফলাফল, হাজিরা থেকে ফি — স্কুলের সব কাজ এক প্ল্যাটফর্মে।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${anekBangla.variable} ${hindSiliguri.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
