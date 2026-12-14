import { ClassPicker } from "@/components/home/ClassPicker";
import { FEATURES } from "@/components/home/data";
import { ResultLookup } from "@/components/home/ResultLookup";
import { Container } from "@/components/site/Container";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { PORTAL_LINKS } from "@/lib/site";
import Link from "next/link";
import { latestNotices } from "@/lib/data/public";
import { getContent } from "@/lib/content";
import { publishedExams } from "@/lib/data/results";
import { subjectNames } from "@/lib/data/public";
import { toBn } from "@/lib/bn";

type Notice = Awaited<ReturnType<typeof latestNotices>>[number];

type T = Awaited<ReturnType<typeof getContent>>;

function Hero({ t }: { t: T }) {
  const stats = ([1, 2, 3] as const).map((n) => ({ value: t(`home.stat${n}.value`), label: t(`home.stat${n}.label`) }));
  const badge = t("home.hero.badge");
  return (
    <Container className="flex flex-wrap items-center gap-12 py-[72px]">
      <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-6">
        {badge && (
          <span className="self-start rounded-full bg-warn-soft px-3.5 py-1.5 text-sm font-semibold text-[#92400E]">{badge}</span>
        )}
        <h1 className="text-[40px] font-extrabold leading-[1.15] sm:text-6xl">
          {t("home.hero.title1")}
          <br />
          <span className="text-brand">{t("home.hero.title2")}</span>
        </h1>
        <p className="m-0 max-w-[540px] text-[19px] leading-[1.7] text-body">
          {t("home.hero.text")}
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/admission" size="lg">
            অনলাইনে ভর্তি হোন
          </ButtonLink>
          <ButtonLink href={PORTAL_LINKS.parentApp} size="lg" variant="outline">
            অ্যাপ দেখুন
          </ButtonLink>
        </div>
        <dl className="m-0 flex flex-wrap gap-8 pt-2">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[15px] text-muted">{s.label}</dt>
              <dd className="m-0 font-display text-[30px] font-extrabold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative min-w-0 flex-[1_1_440px]">
        <PictureSlot label="স্কুল ক্যাম্পাসের ছবি" className="aspect-[5/4] w-full rounded-[28px]" />
        <div className="absolute bottom-9 left-2 flex items-center gap-3 rounded-[18px] bg-white px-[18px] py-4 shadow-[0_12px_32px_rgba(16,25,53,.12)] sm:-left-5">
          <div className="flex size-11 items-center justify-center rounded-xl bg-success-soft text-success">
            <Icon name="check" size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="font-semibold">আজকের উপস্থিতি</div>
            <div className="text-sm text-muted">ফিঙ্গারপ্রিন্ট হাজিরা</div>
          </div>
        </div>
        <div className="absolute right-2 top-7 rounded-[18px] bg-ink px-[18px] py-3.5 text-white shadow-[0_12px_32px_rgba(16,25,53,.2)] sm:-right-3">
          <div className="text-[13px] text-on-dark">অভিভাবকের ফোনে</div>
          <div className="font-semibold">রাফি স্কুলে পৌঁছেছে · ৭:৫২</div>
        </div>
      </div>
    </Container>
  );
}

function NoticeTicker({ notices }: { notices: Notice[] }) {
  if (notices.length === 0) return null;
  return (
    <div className="bg-ink text-white">
      <Container className="flex items-center gap-4 overflow-hidden py-3.5">
        <span className="shrink-0 rounded-lg bg-accent px-3 py-1 font-bold text-ink">সর্বশেষ</span>
        <span className="whitespace-nowrap">
          {notices.map((n) => n.title).join(" · ")}
        </span>
      </Container>
    </div>
  );
}

function Features() {
  return (
    <Container id="about" className="pb-10 pt-[88px]">
      <div className="mx-auto mb-12 max-w-[680px] text-center">
        <Eyebrow className="mb-2">স্মার্ট ফিচার</Eyebrow>
        <h2 className="text-[32px] leading-tight sm:text-[42px]">এক প্ল্যাটফর্মে পুরো স্কুল</h2>
        <p className="mb-0 mt-3 text-[17px] leading-[1.7] text-muted">
          ওয়েবসাইট, মোবাইল অ্যাপ আর ম্যানেজমেন্ট সিস্টেম একই ডেটাবেসে যুক্ত — একবার তথ্য দিলেই সবখানে আপডেট।
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <div
              className="flex size-12 items-center justify-center rounded-[14px]"
              style={{ background: f.bg, color: f.fg }}
            >
              <Icon name={f.icon} />
            </div>
            <h3 className="text-xl">{f.title}</h3>
            <p className="m-0 text-[15px] leading-[1.65] text-muted">{f.text}</p>
          </div>
        ))}
      </div>
    </Container>
  );
}

function ResultAndNotices({ notices, exams }: { notices: Notice[]; exams: { id: string; label: string }[] }) {
  return (
    <Container className="flex flex-wrap gap-6 pb-[72px]">
      <section
        id="result"
        className="flex min-w-0 flex-[1_1_440px] scroll-mt-6 flex-col gap-[18px] rounded-[28px] bg-brand p-9 text-white"
      >
        <h2 className="text-[32px]">অনলাইনে ফলাফল দেখুন</h2>
        <p className="m-0 leading-relaxed text-on-brand">শ্রেণি, পরীক্ষা ও রোল দিয়ে মার্কশিট দেখুন ও ডাউনলোড করুন।</p>
        <ResultLookup exams={exams} />
      </section>
      <section
        id="notice"
        className="flex min-w-0 flex-[1_1_440px] scroll-mt-6 flex-col gap-4 rounded-[28px] border border-line bg-white p-9"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[32px]">নোটিশ বোর্ড</h2>
          <Link href="#" className="font-semibold">
            সব দেখুন
          </Link>
        </div>
        <ul className="m-0 list-none p-0">
          {notices.length === 0 && <li className="py-3 text-muted">এখনো কোনো নোটিশ নেই।</li>}
          {notices.map((n) => (
            <li key={n.id} className="flex items-center gap-4 border-b border-divider py-3">
              <div className="w-14 shrink-0 rounded-xl bg-canvas py-2 text-center">
                <div className="font-display text-[22px] font-extrabold leading-none">{n.day}</div>
                <div className="text-xs text-muted">{n.month}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{n.title}</div>
                <div className="text-sm text-muted">{n.tag}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}

function AppBand() {
  return (
    <Container className="pb-20">
      <div className="flex flex-wrap items-center justify-between gap-8 rounded-[32px] bg-ink p-8 text-white sm:p-12">
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 className="text-3xl leading-tight sm:text-[38px]">সন্তানের পড়াশোনা এখন হাতের মুঠোয়</h2>
          <p className="mb-0 mt-3 text-[17px] leading-[1.7] text-on-dark">
            হাজিরার নোটিফিকেশন, হোমওয়ার্ক, ফলাফল, বিকাশ/নগদে ফি পরিশোধ আর শিক্ষকের সাথে সরাসরি মেসেজ।
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={PORTAL_LINKS.parentApp} variant="white" className="rounded-[14px] px-[22px]">
            Google Play
          </ButtonLink>
          <ButtonLink href={PORTAL_LINKS.parentApp} variant="ghost-dark" className="rounded-[14px] px-[22px]">
            App Store
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}

export default async function HomePage() {
  const [notices, t, published, subjects] = await Promise.all([latestNotices(), getContent(), publishedExams(), subjectNames()]);
  const exams = published.map((e) => ({ id: e.id, label: `${e.name} ${toBn(e.year)}` }));
  return (
    <>
      <SiteHeader variant="home" />
      <main>
        <Hero t={t} />
        <NoticeTicker notices={notices} />
        <Features />
        <Container id="classes" className="scroll-mt-6 py-16">
          <ClassPicker subjects={subjects} />
        </Container>
        <ResultAndNotices notices={notices} exams={exams} />
        <AppBand />
      </main>
      <SiteFooter variant="full" />
    </>
  );
}
