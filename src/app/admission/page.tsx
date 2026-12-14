import type { Metadata } from "next";
import { AdmissionForm } from "@/components/admission/AdmissionForm";
import { Container } from "@/components/site/Container";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getContent } from "@/lib/content";
import { getSchool } from "@/lib/school";
import { joinParts } from "@/lib/text";

export const metadata: Metadata = { title: "অনলাইন ভর্তি ফর্ম" };


const REQUIRED_DOCS = [
  "শিক্ষার্থীর জন্ম নিবন্ধন সনদ",
  "পাসপোর্ট সাইজের ছবি",
  "পূর্ববর্তী শ্রেণির প্রত্যয়নপত্র",
  "অভিভাবকের জাতীয় পরিচয়পত্র",
];

export default async function AdmissionPage() {
  const [SCHOOL, t] = await Promise.all([getSchool(), getContent()]);
  const DATES = [
    ["আবেদন শুরু", t("admission.date_start")],
    ["শেষ তারিখ", t("admission.date_end")],
    ["ভর্তি পরীক্ষা / লটারি", t("admission.date_exam")],
    ["ফলাফল প্রকাশ", t("admission.date_result")],
  ];
  return (
    <>
      <SiteHeader variant="minimal" />
      <main>
        <Container className="flex flex-wrap items-start gap-7 pb-16 pt-10">
          <AdmissionForm fee={t("admission.fee")} feeNote={t("admission.fee_note")} session={t("admission.session")} open={t("admission.open").trim() !== "না"} />
          <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
            <div className="flex flex-col gap-3.5 rounded-3xl bg-ink p-6 text-white">
              <h2 className="text-xl">গুরুত্বপূর্ণ তারিখ</h2>
              <dl className="m-0">
                {DATES.map(([k, v], i) => (
                  <div
                    key={k}
                    className={`flex justify-between py-2.5 text-[15px] ${i < DATES.length - 1 ? "border-b border-dark-line" : ""}`}
                  >
                    <dt className="text-on-dark">{k}</dt>
                    <dd className="m-0 font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-2.5 rounded-3xl border border-line bg-white p-6">
              <h2 className="text-xl">প্রয়োজনীয় কাগজপত্র</h2>
              <ul className="m-0 list-disc pl-5 text-[15px] leading-[1.9] text-body">
                {REQUIRED_DOCS.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-warn-soft p-5 text-[15px] leading-[1.7] text-warn-ink">
              <b>সাহায্য দরকার?</b>
              <br />
              অফিস: {joinParts([SCHOOL.phone, t("admission.office_hours")])}
            </div>
          </aside>
        </Container>
      </main>
    </>
  );
}
