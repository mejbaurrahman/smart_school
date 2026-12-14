import type { Metadata } from "next";
import { and, asc, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { ComplaintForm } from "@/components/complaint/ComplaintForm";
import { Container } from "@/components/site/Container";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "অভিযোগ জানান" };

export default async function ComplaintPage() {
  const teachers = await db
    .select({ id: schema.staff.id, name: schema.staff.name, subject: schema.staff.subject })
    .from(schema.staff)
    .where(and(eq(schema.staff.active, true), eq(schema.staff.kind, "teacher"), ne(schema.staff.designation, "প্রধান শিক্ষক")))
    .orderBy(asc(schema.staff.sortOrder), asc(schema.staff.name));
  return (
    <>
      <SiteHeader active="/complaint" />
      <main>
        <PageHero eyebrow="গোপনীয় অভিযোগ" title="অভিযোগ জানান">
          আপনার অভিযোগ শুধু নির্ধারিত দায়িত্বপ্রাপ্ত ব্যক্তিরাই দেখতে পারবেন। যার বিরুদ্ধে অভিযোগ, তিনি কখনো দেখতে
          পারবেন না।
        </PageHero>
        <Container className="flex flex-wrap items-start gap-6 py-10">
          <ComplaintForm teachers={teachers} />
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
