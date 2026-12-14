import { asc, count } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, Panel, PanelTitle, StatCard, StatGrid } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { db, schema } from "@/db";
import { toBn } from "@/lib/bn";

export const metadata: Metadata = { title: "ওভারভিউ" };

export default async function SuperHome() {
  const [[profile], [students], [users], [notices]] = await Promise.all([
    db.select().from(schema.schoolProfile).orderBy(asc(schema.schoolProfile.createdAt)).limit(1),
    db.select({ n: count() }).from(schema.students),
    db.select({ n: count() }).from(schema.users),
    db.select({ n: count() }).from(schema.notices),
  ]);

  return (
    <>
      <AdminPageHeader title="সুপার অ্যাডমিন" subtitle="এই ইনস্টলেশনের সব ডেটার পূর্ণ নিয়ন্ত্রণ" />

      <StatGrid>
        <StatCard label="শিক্ষার্থী" value={toBn(students.n)} />
        <StatCard label="ব্যবহারকারী" value={toBn(users.n)} />
        <StatCard label="নোটিশ" value={toBn(notices.n)} />
      </StatGrid>

      <Panel>
        <PanelTitle
          action={
            <ButtonLink size="sm" href={profile ? `/super/data/school_profile/${profile.id}` : "/super/data/school_profile/new"}>
              {profile ? "স্কুলের তথ্য সম্পাদনা" : "স্কুলের তথ্য যোগ করুন"}
            </ButtonLink>
          }
        >
          স্কুলের তথ্য
        </PanelTitle>
        {profile ? (
          <div className="flex items-center gap-3">
            <span className="size-4 shrink-0 rounded-full" style={{ background: profile.brandColor }} aria-hidden="true" />
            <div>
              <div className="font-display text-xl font-bold">{profile.name}</div>
              <div className="text-sm text-muted">
                {[profile.address, profile.area, profile.eiin && `EIIN: ${profile.eiin}`].filter(Boolean).join(" · ") || "ঠিকানা দেওয়া হয়নি"}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-muted">এখনো স্কুলের তথ্য দেওয়া হয়নি; ওয়েবসাইটে সাধারণ নাম দেখাচ্ছে।</p>
        )}
      </Panel>

      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
        {[
          { href: "/super/content", title: "ওয়েবসাইটের লেখা", text: "হোমপেজের শিরোনাম, পরিসংখ্যান, সভাপতি ও প্রধান শিক্ষকের বাণী ইত্যাদি।" },
          { href: "/super/data", title: "সব ডেটা টেবিল", text: "যেকোনো টেবিলের কাঁচা ডেটা দেখুন, যোগ করুন, বদলান বা মুছুন।" },
          { href: "/super/data/users", title: "ব্যবহারকারী", text: "অ্যাডমিন, শিক্ষক ও অভিভাবকের অ্যাকাউন্ট ও পাসওয়ার্ড।" },
          { href: "/super/data/audit_log", title: "অডিট লগ", text: "সুপার অ্যাডমিন প্যানেল থেকে করা প্রতিটি পরিবর্তন।" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="text-ink hover:text-ink">
            <Panel className="flex h-full flex-col gap-1.5 hover:border-brand">
              <span className="font-display text-lg font-bold">{c.title}</span>
              <span className="text-sm text-muted">{c.text}</span>
            </Panel>
          </Link>
        ))}
      </div>
    </>
  );
}
