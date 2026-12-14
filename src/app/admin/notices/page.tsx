import type { Metadata } from "next";
import { NoticeComposer, type RecentNotice } from "@/components/admin/notices/NoticeComposer";
import { AdminPageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth/session";
import { bnTime } from "@/lib/academic";
import { bnDate, nowTime } from "@/lib/dates";
import { noticeAudiences, recentNotices } from "@/lib/data/notices";

export const metadata: Metadata = { title: "নোটিশ" };

const CHANNEL_LABEL: Record<string, string> = { website: "ওয়েবসাইট", app: "অ্যাপ" };

export default async function NoticesPage() {
  await requireRole(["school_admin", "staff"], "/admin/notices");
  const [audiences, rows] = await Promise.all([noticeAudiences(), recentNotices()]);
  const label = new Map(audiences.map((a) => [a.key, a.label]));
  const now = new Date();
  const recent: RecentNotice[] = rows.map((n) => ({
    id: n.id,
    title: n.title,
    pinned: n.pinned,
    scheduled: n.publishedAt > now,
    sub: [
      label.get(n.audience) ?? n.audience,
      n.channels.map((c) => CHANNEL_LABEL[c] ?? c).join(" + "),
      `${bnDate(n.publishedAt, false)}${n.publishedAt > now ? `, ${bnTime(nowTime(n.publishedAt))}` : ""}`,
    ].join(" · "),
  }));

  return (
    <>
      <AdminPageHeader title="নোটিশ প্রকাশ" subtitle="ওয়েবসাইটের নোটিশ বোর্ড ও অভিভাবক অ্যাপে একসাথে নোটিশ" />
      <NoticeComposer audiences={audiences} recent={recent} />
    </>
  );
}
