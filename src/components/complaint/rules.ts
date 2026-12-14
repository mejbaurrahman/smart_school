/**
 * Who can see a complaint, by whom it is against.
 * The person a complaint is about must never be able to see it.
 */
export type ComplaintTarget = "teacher" | "head" | "student" | "other";

export const COMPLAINT_RULES: Record<
  ComplaintTarget,
  { label: string; viewers: string[]; who: string; hidden: string; personLabel: string; personHint: string }
> = {
  teacher: {
    label: "শিক্ষক",
    viewers: ["সভাপতি", "প্রধান শিক্ষক"],
    who: "প্রধান শিক্ষক ও সভাপতি",
    hidden: "অভিযুক্ত শিক্ষক, অন্য শিক্ষকরা ও অভিযোগ ব্যবস্থাপনা শিক্ষক",
    personLabel: "কোন শিক্ষক?",
    personHint: "শিক্ষক নির্বাচন করুন",
  },
  head: {
    label: "প্রধান শিক্ষক",
    viewers: ["সভাপতি"],
    who: "শুধু সভাপতি",
    hidden: "প্রধান শিক্ষক নিজে, সব শিক্ষক ও অভিযোগ ব্যবস্থাপনা শিক্ষক",
    personLabel: "প্রধান শিক্ষক",
    personHint: "[প্রধান শিক্ষকের নাম]",
  },
  student: {
    label: "শিক্ষার্থী",
    viewers: ["সভাপতি", "প্রধান শিক্ষক", "অভিযোগ ব্যবস্থাপনা শিক্ষক", "অভিযুক্ত শিক্ষার্থীর অভিভাবক"],
    who: "সংশ্লিষ্ট অভিভাবক, প্রধান শিক্ষক, সভাপতি ও অভিযোগ ব্যবস্থাপনা শিক্ষক",
    hidden: "অন্য শিক্ষার্থী, তাদের অভিভাবক ও সাধারণ শিক্ষকরা",
    personLabel: "কোন শিক্ষার্থী?",
    personHint: "শ্রেণি ও নাম নির্বাচন করুন",
  },
  other: {
    label: "অন্যান্য (স্টাফ / সুবিধা)",
    viewers: ["সভাপতি", "প্রধান শিক্ষক"],
    who: "প্রধান শিক্ষক ও সভাপতি",
    hidden: "সাধারণ শিক্ষক ও অভিযোগ ব্যবস্থাপনা শিক্ষক",
    personLabel: "কোন বিষয়?",
    personHint: "স্টাফ / পরিবহন / অবকাঠামো / অন্যান্য",
  },
};
