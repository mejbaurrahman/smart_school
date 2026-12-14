/**
 * Seed a demo school and the first super admin.
 *
 *   SUPERADMIN_EMAIL=you@example.com SUPERADMIN_PASSWORD='…' npm run db:seed
 *
 * Without SUPERADMIN_PASSWORD a random one is generated and printed once.
 * Safe to run again: existing rows are left alone.
 */
import { randomBytes } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { connect } from "../src/db/connect";
import * as s from "../src/db/schema";
import { hashPassword } from "../src/lib/auth/password";

const db = connect();

async function ensureUser(email: string, name: string, role: s.Role, schoolId: string | null, password?: string) {
  const [existing] = await db.select().from(s.users).where(sql`lower(${s.users.email}) = ${email.toLowerCase()}`);
  if (existing) return console.log(`• ${role} ${email} already exists`);
  const pw = password ?? randomBytes(9).toString("base64url");
  await db.insert(s.users).values({ email, name, role, schoolId, passwordHash: await hashPassword(pw) });
  console.log(`• created ${role}: ${email}${password ? "" : `  password: ${pw}`}`);
}

async function main() {
  const superEmail = process.env.SUPERADMIN_EMAIL ?? "superadmin@example.com";
  await ensureUser(superEmail, "সুপার অ্যাডমিন", "super_admin", null, process.env.SUPERADMIN_PASSWORD);

  const slug = process.env.DEMO_SCHOOL_SLUG ?? "demo";
  let [school] = await db.select().from(s.schools).where(eq(s.schools.slug, slug));
  if (school) {
    console.log(`• school "${slug}" already exists; skipping demo data`);
    process.exit(0);
  }
  [school] = await db
    .insert(s.schools)
    .values({
      slug,
      name: "স্মার্ট স্কুল",
      nameEn: "Smart School",
      tagline: "১ম – ১০ম শ্রেণি",
      eiin: "[নম্বর]",
      established: "[সাল]",
      phone: "[০১XXXXXXXXX]",
      email: "[info@school.edu.bd]",
      address: "[স্কুলের ঠিকানা]",
      area: "[উপজেলা, জেলা]",
    })
    .returning();
  const schoolId = school.id;
  console.log(`• created school "${school.name}" (${slug})`);

  await ensureUser(`admin@${slug}.school`, "প্রধান শিক্ষক", "school_admin", schoolId);
  await ensureUser(`teacher@${slug}.school`, "মো. করিম", "teacher", schoolId);
  await ensureUser(`guardian@${slug}.school`, "আহমেদ সাহেব", "guardian", schoolId);

  const students = [
    ["SS-2022-0401", 1, "আয়েশা সিদ্দিকা", "০১৭১১-XXXXXX"],
    ["SS-2022-0402", 2, "ইমরান হোসেন", "০১৮১৯-XXXXXX"],
    ["SS-2022-0403", 3, "জান্নাতুল ফেরদৌস", "০১৯১২-XXXXXX"],
    ["SS-2022-0404", 4, "তাহমিদ রহমান", "০১৫৫২-XXXXXX"],
    ["SS-2022-0405", 5, "নাফিসা আক্তার", "০১৭৩০-XXXXXX"],
    ["SS-2022-0406", 6, "মাহির চৌধুরী", "০১৬১১-XXXXXX"],
    ["SS-2022-0418", 12, "রাফি আহমেদ", "০১৭১৫-XXXXXX"],
    ["SS-2022-0419", 13, "সাদিয়া ইসলাম", "০১৮৪৪-XXXXXX"],
  ] as const;
  const inserted = await db
    .insert(s.students)
    .values(
      students.map(([studentCode, roll, name, guardianPhone]) => ({
        schoolId,
        studentCode,
        roll,
        name,
        guardianPhone,
        classLevel: 7,
        section: "ক",
      })),
    )
    .returning();

  // Fee status matching the earlier sample screens: two due, one partial.
  const due = new Set(["SS-2022-0403", "SS-2022-0406"]);
  const partial = new Set(["SS-2022-0405"]);
  await db.insert(s.feeInvoices).values(
    inserted.map((st) => ({
      schoolId,
      studentId: st.id,
      title: "ডিসেম্বর মাসের বেতন",
      amount: 1500,
      dueDate: "2026-12-20",
      paidAmount: due.has(st.studentCode) ? 0 : partial.has(st.studentCode) ? 800 : 1500,
      paidAt: due.has(st.studentCode) ? null : new Date(),
    })),
  );

  await db.insert(s.notices).values([
    { schoolId, title: "বার্ষিক পরীক্ষা ২০২৬ এর ফলাফল প্রকাশ", category: "ফলাফল", publishedAt: new Date("2026-12-10") },
    { schoolId, title: "২০২৭ শিক্ষাবর্ষে ভর্তি বিজ্ঞপ্তি", category: "ভর্তি", publishedAt: new Date("2026-12-08") },
    { schoolId, title: "বিজয় দিবস উদযাপন অনুষ্ঠানসূচি", category: "অনুষ্ঠান", publishedAt: new Date("2026-12-05") },
    { schoolId, title: "শীতকালীন ছুটির নোটিশ", category: "ছুটি", publishedAt: new Date("2026-12-01") },
  ]);

  const roles = [
    "সভাপতি",
    "সদস্য সচিব (প্রধান শিক্ষক)",
    "অভিভাবক সদস্য",
    "অভিভাবক সদস্য",
    "অভিভাবক সদস্য",
    "অভিভাবক সদস্য",
    "সংরক্ষিত মহিলা অভিভাবক সদস্য",
    "শিক্ষক প্রতিনিধি",
    "শিক্ষক প্রতিনিধি",
    "সংরক্ষিত মহিলা শিক্ষক প্রতিনিধি",
    "দাতা সদস্য",
  ];
  await db.insert(s.committeeMembers).values(roles.map((role, i) => ({ schoolId, role, name: "[নাম]", sortOrder: i })));

  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
