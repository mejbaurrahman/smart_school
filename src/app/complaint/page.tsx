import type { Metadata } from "next";
import { ComplaintForm } from "@/components/complaint/ComplaintForm";
import { Container } from "@/components/site/Container";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "অভিযোগ জানান" };

export default function ComplaintPage() {
  return (
    <>
      <SiteHeader active="/complaint" />
      <main>
        <PageHero eyebrow="গোপনীয় অভিযোগ" title="অভিযোগ জানান">
          আপনার অভিযোগ শুধু নির্ধারিত দায়িত্বপ্রাপ্ত ব্যক্তিরাই দেখতে পারবেন। যার বিরুদ্ধে অভিযোগ, তিনি কখনো দেখতে
          পারবেন না।
        </PageHero>
        <Container className="flex flex-wrap items-start gap-6 py-10">
          <ComplaintForm />
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
