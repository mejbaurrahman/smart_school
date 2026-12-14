import type { Metadata } from "next";
import { FeePayment } from "@/components/fee/FeePayment";
import { Container } from "@/components/site/Container";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getContent } from "@/lib/content";
import { payNumbers } from "@/lib/data/paynumbers";

export const metadata: Metadata = { title: "অনলাইনে ফি পরিশোধ" };

export default async function FeePage() {
  const [numbers, c] = await Promise.all([payNumbers(), getContent()]);
  return (
    <>
      <SiteHeader active="/fee" />
      <main>
        <PageHero eyebrow="অনলাইন পেমেন্ট" title="স্কুলের ফি পরিশোধ করুন">
          অ্যাপ ছাড়াই শিক্ষার্থী আইডি দিয়ে বকেয়া দেখুন, বিকাশ/নগদ/রকেটে পরিশোধ করে ট্রানজেকশন আইডি জমা দিন। অফিস যাচাই করলে রসিদ তৈরি হবে।
        </PageHero>
        <Container className="flex flex-wrap items-start gap-6 py-10">
          <FeePayment numbers={numbers} lateNote={c("fee.late_note")} />
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
