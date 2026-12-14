import type { Metadata } from "next";
import { TeacherDirectory } from "@/components/committee/TeacherDirectory";
import { Container } from "@/components/site/Container";
import { PageHero } from "@/components/site/PageHero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { committee, teacherDirectory } from "@/lib/data/public";
import { getContent, paragraphs } from "@/lib/content";

type T = Awaited<ReturnType<typeof getContent>>;

export const metadata: Metadata = { title: "শিক্ষক ও পরিচালনা কমিটি" };

/** Badge colour by committee role. */
function roleColor(role: string) {
  if (role.includes("মহিলা")) return "#BE185D";
  if (role.startsWith("সভাপতি")) return "#4F46E5";
  if (role.includes("প্রধান শিক্ষক")) return "#0F766E";
  if (role.includes("অভিভাবক")) return "#B45309";
  if (role.includes("শিক্ষক")) return "#0369A1";
  return "#6D28D9";
}

function PresidentMessage({ t }: { t: T }) {
  return (
    <Card className="flex flex-wrap items-start gap-9 sm:p-10">
      <div className="flex flex-[0_1_260px] flex-col gap-3">
        <PictureSlot label="সভাপতির ছবি" className="aspect-[4/5] w-full rounded-3xl" />
        <div>
          <div className="font-display text-[22px] font-extrabold">{t("committee.president.name")}</div>
          <div className="text-muted">সভাপতি, পরিচালনা কমিটি</div>
        </div>
      </div>
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-4">
        <Eyebrow>সভাপতির বাণী</Eyebrow>
        <h2 className="text-[28px] leading-[1.3] sm:text-[34px]">{t("committee.president.heading")}</h2>
        <div className="flex flex-col gap-3.5 text-[17px] leading-[1.9] text-body">
          {paragraphs(t("committee.president.message")).map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
        </div>
      </div>
    </Card>
  );
}

function HeadTeacherMessage({ t }: { t: T }) {
  return (
    <Card className="flex flex-wrap items-center gap-7 border-brand-tint bg-brand-soft">
      <PictureSlot label="প্রধান শিক্ষকের ছবি" className="size-[120px] rounded-3xl bg-white text-xs" />
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
        <Eyebrow>প্রধান শিক্ষকের বাণী</Eyebrow>
        {paragraphs(t("committee.head.message")).map((p) => (
          <p key={p} className="m-0 text-[17px] leading-[1.8] text-body">
            {p}
          </p>
        ))}
        <b>{t("committee.head.name")}</b>
      </div>
    </Card>
  );
}

function ManagingCommittee({ members, t }: { members: Awaited<ReturnType<typeof committee>>; t: T }) {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <Eyebrow>পরিচালনা কমিটি</Eyebrow>
        <h2 className="text-[30px] sm:text-4xl">স্কুল পরিচালনা কমিটি</h2>
        <p className="mb-0 mt-1.5 text-muted">মেয়াদ: {t("committee.term")}</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4 p-0">
        {members.length === 0 && <li className="text-muted">কমিটির তথ্য এখনো যোগ করা হয়নি।</li>}
        {members.map((m) => (
          <li key={m.id} className="flex items-center gap-3.5 rounded-[20px] border border-line bg-white p-[18px]">
            <PictureSlot label="ছবি" className="size-16 rounded-[18px] text-[11px]" />
            <div className="min-w-0">
              <div className="text-[17px] font-bold">{m.name}</div>
              <div className="text-sm font-semibold" style={{ color: roleColor(m.role) }}>
                {m.role}
              </div>
              {m.phone && <div className="text-[13px] text-muted">{m.phone}</div>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function CommitteePage() {
  const [members, t, teachers] = await Promise.all([committee(), getContent(), teacherDirectory()]);
  return (
    <>
      <SiteHeader active="/committee" />
      <main>
        <PageHero eyebrow="আমাদের পরিচিতি" title="শিক্ষক ও পরিচালনা কমিটি">
          যাঁদের নেতৃত্ব আর যত্নে প্রতিদিন এগিয়ে চলছে স্মার্ট স্কুল।
        </PageHero>
        <Container className="flex flex-col gap-14 pb-14 pt-14">
          <PresidentMessage t={t} />
          <HeadTeacherMessage t={t} />
          <ManagingCommittee members={members} t={t} />
          <TeacherDirectory teachers={teachers} />
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
