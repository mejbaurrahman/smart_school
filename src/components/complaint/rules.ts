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

/** Staff roles that may be granted access to complaints. */
export type ViewerRole = "president" | "head" | "cmt" | "guardian" | "teacher";

export const ROLE_LABELS: Record<Exclude<ViewerRole, "teacher">, string> = {
  president: "সভাপতি",
  head: "প্রধান শিক্ষক",
  cmt: "অভিযোগ ব্যবস্থাপনা শিক্ষক",
  guardian: "সংশ্লিষ্ট অভিভাবক",
};

/** Which roles may open a complaint, by whom it is against. Teachers never can. */
export const COMPLAINT_ACCESS: Record<ComplaintTarget, ViewerRole[]> = {
  teacher: ["president", "head"],
  head: ["president"],
  student: ["president", "head", "cmt", "guardian"],
  other: ["president", "head"],
};

/**
 * Access check. A guardian sees only complaints about their own child;
 * nobody sees a complaint about themselves (enforced by the target rules).
 */
export function canViewComplaint(
  role: ViewerRole,
  complaint: { target: ComplaintTarget; guardianOf?: string },
  viewer?: { childId?: string },
): boolean {
  if (role === "guardian") {
    return complaint.target === "student" && !!viewer?.childId && complaint.guardianOf === viewer.childId;
  }
  return COMPLAINT_ACCESS[complaint.target].includes(role);
}

/** Complaint status, as stored, with its label and badge colour. */
export const COMPLAINT_STATUS = {
  new: { label: "নতুন", tone: "danger" },
  investigating: { label: "তদন্তাধীন", tone: "warn" },
  hearing: { label: "শুনানি নির্ধারিত", tone: "brand" },
  guardian_informed: { label: "অভিভাবককে জানানো হয়েছে", tone: "brand" },
  resolved: { label: "নিষ্পন্ন", tone: "success" },
} as const;
export type ComplaintStatus = keyof typeof COMPLAINT_STATUS;
