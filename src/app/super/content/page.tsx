import type { Metadata } from "next";
import { AdminPageHeader, Panel, PanelTitle } from "@/components/admin/ui";
import { ContentField } from "@/components/super/ContentField";
import { db, schema } from "@/db";
import { CONTENT_DEFAULTS } from "@/lib/content-defaults";

export const metadata: Metadata = { title: "ওয়েবসাইটের লেখা" };

const GROUPS: { prefix: string; title: string }[] = [
  { prefix: "home.", title: "হোমপেজ" },
  { prefix: "committee.", title: "শিক্ষক ও কমিটি পাতা" },
  { prefix: "admission.", title: "ভর্তি পাতা" },
];

export default async function ContentPage() {
  const rows = await db.select().from(schema.siteContent);
  const saved = new Map(rows.map((r) => [r.key, r.value]));
  const entries = Object.entries(CONTENT_DEFAULTS);

  return (
    <>
      <AdminPageHeader title="ওয়েবসাইটের লেখা" subtitle="ওয়েবসাইটে যে লেখাগুলো দেখা যায়, সেগুলো এখান থেকে বদলান। স্কুলের নাম, ঠিকানা ও রং বদলাতে ‘স্কুলের তথ্য’ দেখুন।" />
      {GROUPS.map((g) => (
        <Panel key={g.prefix}>
          <PanelTitle>{g.title}</PanelTitle>
          {entries
            .filter(([k]) => k.startsWith(g.prefix))
            .map(([k, d]) => (
              <ContentField key={k} k={k} description={d.description} value={saved.get(k) ?? d.value} fallback={d.value} custom={saved.has(k)} />
            ))}
        </Panel>
      ))}
    </>
  );
}
