import type { Metadata } from "next";
import { FeePayment } from "@/components/fee/FeePayment";
import { Container } from "@/components/site/Container";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "অনলাইনে ফি পরিশোধ" };

export default function FeePage() {
  return (
    <>
      <SiteHeader active="/fee" />
      <main>
        <PageHero eyebrow="অনলাইন পেমেন্ট" title="স্কুলের ফি পরিশোধ করুন">
          অ্যাপ ছাড়াই শিক্ষার্থী আইডি দিয়ে বেতন, পরীক্ষা ফি ও অন্যান্য ফি পরিশোধ করুন। সাথে সাথে রসিদ পাবেন।
        </PageHero>
        <Container className="flex flex-wrap items-start gap-6 py-10">
          <FeePayment />
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
