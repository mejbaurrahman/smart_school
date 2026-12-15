/**
 * Prepare a new installation:
 *
 *   SUPERADMIN_PHONE=01XXXXXXXXX SUPERADMIN_PASSWORD='…' SCHOOL_NAME='…' npm run db:seed
 *
 * Creates the super admin (logs in with mobile number + password) and the school profile.
 * Add `-- --demo` to also load a demo school: teachers, students, fees, routine, exams,
 * library, complaints and demo logins (all with the password in DEMO_PASSWORD, default demo1234).
 * Without SUPERADMIN_PASSWORD a random one is generated and printed once.
 * Safe to run again: existing rows are left alone.
 */
import { describeDatabase } from "./load-env";
import { randomBytes } from "node:crypto";
import { count, eq, isNull, and, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { connect } from "../src/db/connect";
import * as s from "../src/db/schema";
import { hashPassword } from "../src/lib/auth/password";
import { normalizePhone } from "../src/lib/phone";

const db = connect();
const demo = process.argv.includes("--demo");
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "demo1234";

type UserOpts = { password?: string; email?: string; permissions?: string[] };

async function ensureUser(phoneInput: string, name: string, role: s.Role, opts: UserOpts = {}) {
  const phone = normalizePhone(phoneInput);
  if (!phone) throw new Error(`Not a valid mobile number: ${phoneInput}`);
  const [existing] = await db.select().from(s.users).where(eq(s.users.phone, phone));
  if (existing) {
    console.log(`• ${role} ${phone} already exists`);
    return existing.id;
  }
  // An account made before logins used mobile numbers: give it this number.
  const [old] = opts.email
    ? await db.select().from(s.users).where(and(sql`lower(${s.users.email}) = ${opts.email.toLowerCase()}`, isNull(s.users.phone)))
    : role === "super_admin"
      ? await db.select().from(s.users).where(and(eq(s.users.role, "super_admin"), isNull(s.users.phone))).limit(1)
      : [];
  if (old) {
    await db.update(s.users).set({ phone, permissions: opts.permissions ?? old.permissions }).where(eq(s.users.id, old.id));
    console.log(`• ${role} ${old.email ?? old.name}: login number set to ${phone}`);
    return old.id;
  }
  const pw = opts.password ?? randomBytes(9).toString("base64url");
  const [row] = await db
    .insert(s.users)
    .values({ phone, email: opts.email, name, role, permissions: opts.permissions ?? [], passwordHash: await hashPassword(pw) })
    .returning();
  const show = !opts.password || (demo && role !== "super_admin");
  console.log(`• created ${role}: ${phone}${show ? `  password: ${pw}` : ""}`);
  return row.id;
}

async function isEmpty(table: PgTable) {
  const [{ n }] = await db.select({ n: count() }).from(table);
  return n === 0;
}

/** YYYY-MM-DD in Dhaka, `days` from today. */
function day(days: number) {
  return new Date(Date.now() + days * 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

async function main() {
  console.log(`Database: ${describeDatabase()}`);
  const superPhone = process.env.SUPERADMIN_PHONE;
  if (!superPhone || !normalizePhone(superPhone)) {
    throw new Error("Set SUPERADMIN_PHONE in .env to the super admin's mobile number, e.g. SUPERADMIN_PHONE=01XXXXXXXXX");
  }
  await ensureUser(superPhone, "সুপার অ্যাডমিন", "super_admin", {
    password: process.env.SUPERADMIN_PASSWORD || undefined,
    email: process.env.SUPERADMIN_EMAIL || undefined,
  });

  if (await isEmpty(s.schoolProfile)) {
    await db.insert(s.schoolProfile).values({
      name: process.env.SCHOOL_NAME ?? "স্মার্ট স্কুল",
      eiin: null, // set by the super admin; student and staff IDs need it (lib/codes.ts)
      established: "[সাল]",
      phone: "[০১XXXXXXXXX]",
      email: "[info@school.edu.bd]",
      address: "[স্কুলের ঠিকানা]",
      area: "[উপজেলা, জেলা]",
    });
    console.log("• created school profile (edit it in /super)");
  }

  if (!demo) return finish();
  await seedDemo();
  finish();
}

async function seedDemo() {
  const pw = { password: DEMO_PASSWORD };
  const headUser = await ensureUser("01700000001", "প্রধান শিক্ষক", "school_admin", { ...pw, email: "admin@demo.school" });
  const karimUser = await ensureUser("01700000002", "মো. করিম", "teacher", { ...pw, email: "teacher@demo.school" });
  await ensureUser("01700000003", "সভাপতি (ডেমো)", "president", pw);
  await ensureUser("01700000004", "অফিস সহকারী", "staff", pw);
  const nasrinUser = await ensureUser("01700000005", "নাসরিন আক্তার", "teacher", { ...pw, permissions: ["complaints"] });
  const guardianUser = await ensureUser("01711000000", "আহমেদ সাহেব", "guardian", { ...pw, email: "guardian@demo.school" });

  // Teachers and staff
  if (await isEmpty(s.staff)) {
    const rows: (typeof s.staff.$inferInsert)[] = [
      { name: "[প্রধান শিক্ষকের নাম]", designation: "প্রধান শিক্ষক", department: "প্রশাসন", kind: "teacher", userId: headUser, phone: "01700000001" },
      { name: "মো. করিম", designation: "সিনিয়র শিক্ষক", subject: "গণিত", department: "বিজ্ঞান", userId: karimUser, phone: "01700000002" },
      { name: "নাসরিন আক্তার", designation: "সিনিয়র শিক্ষক", subject: "বাংলা", department: "ভাষা", userId: nasrinUser, phone: "01700000005" },
      { name: "রবিউল ইসলাম", designation: "সহকারী শিক্ষক", subject: "ইংরেজি", department: "ভাষা" },
      { name: "শাহানা বেগম", designation: "সহকারী শিক্ষক", subject: "বিজ্ঞান", department: "বিজ্ঞান" },
      { name: "জাহিদ হাসান", designation: "সহকারী শিক্ষক", subject: "ইতিহাস ও সামাজিক বিজ্ঞান", department: "মানবিক" },
      { name: "তানজিলা রহমান", designation: "সহকারী শিক্ষক", subject: "ডিজিটাল প্রযুক্তি", department: "বিজ্ঞান" },
      { name: "মাওলানা আব্দুল্লাহ", designation: "সহকারী শিক্ষক", subject: "ধর্ম শিক্ষা", department: "মানবিক" },
      { name: "আরিফ হোসেন", designation: "শরীরচর্চা শিক্ষক", subject: "শারীরিক শিক্ষা", department: "মানবিক" },
      { name: "সেলিনা পারভীন", designation: "অফিস সহকারী", kind: "staff", department: "প্রশাসন", phone: "01700000004" },
    ];
    await db.insert(s.staff).values(
      rows.map((r, i) => ({ kind: "teacher", qualification: "[শিক্ষাগত যোগ্যতা]", ...r, sortOrder: i, staffCode: `T-${String(i + 1).padStart(3, "0")}` })),
    );
    console.log("• added teachers and staff");
  }
  const staffRows = await db.select().from(s.staff);
  const staffBySubject = (subj: string) => staffRows.find((x) => x.subject === subj)?.id ?? null;

  // Subjects (class 6–10 set; 1–5 get the primary set)
  if (await isEmpty(s.subjects)) {
    const sec = ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "ইতিহাস ও সামাজিক বিজ্ঞান", "ডিজিটাল প্রযুক্তি", "ধর্ম শিক্ষা", "শারীরিক শিক্ষা"];
    const pri = ["আমার বাংলা বই", "English for Today", "প্রাথমিক গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়"];
    await db.insert(s.subjects).values([
      ...sec.map((name, i) => ({ name, classFrom: 6, classTo: 10, color: i, sortOrder: i })),
      ...pri.map((name, i) => ({ name, classFrom: 1, classTo: 5, color: i, sortOrder: 10 + i })),
    ]);
    console.log("• added subjects");
  }
  const subjectRows = await db.select().from(s.subjects);
  const secSubjects = subjectRows.filter((x) => x.classFrom === 6).sort((a, b) => a.sortOrder - b.sortOrder);

  // Students
  if (await isEmpty(s.students)) {
    const seventh = [
      ["SS-2022-0401", 1, "আয়েশা সিদ্দিকা", "01711000001", "F"],
      ["SS-2022-0402", 2, "ইমরান হোসেন", "01819000002", "M"],
      ["SS-2022-0403", 3, "জান্নাতুল ফেরদৌস", "01912000003", "F"],
      ["SS-2022-0404", 4, "তাহমিদ রহমান", "01552000004", "M"],
      ["SS-2022-0405", 5, "নাফিসা আক্তার", "01730000005", "F"],
      ["SS-2022-0406", 6, "মাহির চৌধুরী", "01611000006", "M"],
      ["SS-2022-0418", 12, "রাফি আহমেদ", "01711000000", "M"],
      ["SS-2022-0419", 13, "সাদিয়া ইসলাম", "01844000019", "F"],
    ] as const;
    const eighth = [
      ["SS-2021-0301", 1, "তানভীর হাসান", "01711000101"],
      ["SS-2021-0302", 2, "মারিয়া ইসলাম", "01711000102"],
      ["SS-2021-0303", 3, "সাকিব আল হাসান", "01711000103"],
      ["SS-2021-0304", 4, "নুসরাত জাহান", "01711000104"],
      ["SS-2021-0305", 5, "আরিয়ান খান", "01711000105"],
      ["SS-2021-0306", 6, "ফারিহা তাসনিম", "01711000106"],
    ] as const;
    await db.insert(s.students).values([
      ...seventh.map(([studentCode, roll, name, guardianPhone, gender]) => ({
        studentCode, roll, name, guardianPhone, gender, classLevel: 7, section: "ক",
        guardianName: guardianPhone === "01711000000" ? "আহমেদ সাহেব" : null,
      })),
      ...eighth.map(([studentCode, roll, name, guardianPhone]) => ({ studentCode, roll, name, guardianPhone, classLevel: 8, section: "খ" })),
      // Rafi's younger sister: the demo guardian has two children.
      { studentCode: "SS-2025-0107", roll: 7, name: "রাইসা আহমেদ", guardianPhone: "01711000000", guardianName: "আহমেদ সাহেব", gender: "F", classLevel: 4, section: "ক" },
    ]);
    await db.update(s.students).set({ guardianUserId: guardianUser }).where(eq(s.students.guardianPhone, "01711000000"));
    console.log("• added students (class 7 ক, class 8 খ, one in class 4)");
  }
  const studentRows = await db.select().from(s.students);

  // Fees
  if (await isEmpty(s.feeRates)) {
    await db.insert(s.feeRates).values([
      { title: "মাসিক বেতন", classFrom: 1, classTo: 5, amount: 1000, sortOrder: 1 },
      { title: "মাসিক বেতন", classFrom: 6, classTo: 8, amount: 1500, sortOrder: 2 },
      { title: "মাসিক বেতন", classFrom: 9, classTo: 10, amount: 1800, sortOrder: 3 },
      { title: "পরীক্ষা ফি", classFrom: 1, classTo: 10, amount: 600, sortOrder: 4 },
    ]);
    console.log("• added fee structure");
  }
  if (await isEmpty(s.feeInvoices)) {
    const due = new Set(["SS-2022-0403", "SS-2022-0406", "SS-2021-0302", "SS-2022-0418"]);
    const partial = new Set(["SS-2022-0405"]);
    const month = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }).slice(0, 7);
    await db.insert(s.feeInvoices).values(
      studentRows.flatMap((st) => {
        const fee = st.classLevel <= 5 ? 1000 : 1500;
        const paid = due.has(st.studentCode) ? 0 : partial.has(st.studentCode) ? 800 : fee;
        return [
          { studentId: st.id, title: "মাসিক বেতন", amount: fee, dueDate: `${month}-20`, paidAmount: paid, paidAt: paid ? new Date() : null, method: paid ? "কাউন্টারে নগদ" : null },
          { studentId: st.id, title: "বার্ষিক পরীক্ষা ফি", amount: 600, dueDate: `${month}-14`, paidAmount: due.has(st.studentCode) ? 0 : 600, paidAt: due.has(st.studentCode) ? null : new Date() },
        ];
      }),
    );
    const paidNow = studentRows.filter((st) => !due.has(st.studentCode));
    await db.insert(s.feePayments).values(
      paidNow.map((st, i) => ({
        studentId: st.id,
        amount: (partial.has(st.studentCode) ? 800 : st.classLevel <= 5 ? 1000 : 1500) + 600,
        method: ["কাউন্টারে নগদ", "বিকাশ", "নগদ", "রকেট"][i % 4],
        receiptNo: `R-${new Date().getFullYear()}-${String(i + 1).padStart(5, "0")}`,
        paidAt: new Date(Date.now() - (i % 6) * 864e5),
      })),
    );
    const rafi = studentRows.find((x) => x.studentCode === "SS-2022-0418");
    if (rafi) await db.insert(s.paymentRequests).values({ studentId: rafi.id, amount: 600, method: "বিকাশ", trxId: "BK7XQ2DEMO", payerPhone: "01711000000" });
    console.log("• added bills, payments and one bKash payment waiting for approval");
  }

  // Routine for 7 ক and 8 খ
  if (await isEmpty(s.routineSlots)) {
    const pattern = [
      [0, 1, 2, 3, 4, 5],
      [1, 0, 3, 2, 6, 7],
      [2, 3, 0, 1, 5, 4],
      [0, 2, 1, 6, 3, 7],
      [3, 1, 0, 2, 4, 6],
      [1, 0, 2, 3, 7, 5],
    ];
    const slots: (typeof s.routineSlots.$inferInsert)[] = [];
    for (const [cls, section, shift, room] of [[7, "ক", 0, "২০৪"], [8, "খ", 2, "৩০১"]] as const) {
      pattern.forEach((row, d) =>
        row.forEach((subj, p) => {
          const sub = secSubjects[(subj + shift) % secSubjects.length];
          slots.push({ classLevel: cls, section, day: d, period: p, subjectId: sub.id, staffId: staffBySubject(sub.name), room });
        }),
      );
    }
    await db.insert(s.routineSlots).values(slots);
    console.log("• added class routines for 7 (ক) and 8 (খ)");
  }

  // Exams: a finished one with published results, and the annual exam starting soon
  if (await isEmpty(s.exams)) {
    const year = Number(day(0).slice(0, 4));
    const [half] = await db.insert(s.exams).values({ name: "অর্ধবার্ষিক পরীক্ষা", year, startsOn: day(-150), endsOn: day(-140), resultsPublished: true, admitPublished: true }).returning();
    const [annual] = await db.insert(s.exams).values({ name: "বার্ষিক পরীক্ষা", year, startsOn: day(1), endsOn: day(10), admitPublished: true }).returning();
    await db.insert(s.examSchedule).values(
      ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "ডিজিটাল প্রযুক্তি"].map((subject, i) => ({
        examId: annual.id, day: day(1 + i * 2), subject, classFrom: 6, classTo: 10, startTime: "10:00", endTime: subject === "ডিজিটাল প্রযুক্তি" ? "12:00" : "13:00",
      })),
    );
    await db.insert(s.examRooms).values([
      { examId: annual.id, name: "কক্ষ ২০৪", capacity: 8, invigilators: "নাসরিন আক্তার, আরিফ হোসেন", sortOrder: 1 },
      { examId: annual.id, name: "কক্ষ ৩০১", capacity: 8, invigilators: "শাহানা বেগম, মাওলানা আব্দুল্লাহ", sortOrder: 2 },
    ]);
    // Half-yearly marks for classes 7 and 8; annual: Bangla and English entered so far.
    const marks: (typeof s.marks.$inferInsert)[] = [];
    studentRows.filter((x) => x.classLevel >= 6).forEach((st, k) => {
      secSubjects.slice(0, 6).forEach((sub, j) => {
        const base = 55 + ((k * 7 + j * 11) % 40);
        marks.push({ examId: half.id, studentId: st.id, subject: sub.name, written: Math.round(base * 0.7), mcq: Math.round(base * 0.3) });
        if (j < 2) marks.push({ examId: annual.id, studentId: st.id, subject: sub.name, written: Math.round((base + 5) * 0.7) % 71, mcq: Math.round(base * 0.3) });
      });
    });
    await db.insert(s.marks).values(marks);
    console.log("• added exams, exam routine, rooms and marks");
  }

  // Attendance: the last two weeks of school days for students and staff
  if (await isEmpty(s.attendance)) {
    const rows: (typeof s.attendance.$inferInsert)[] = [];
    for (let i = 14; i >= 1; i--) {
      const d = day(-i);
      if (new Date(`${d}T12:00:00Z`).getUTCDay() === 5) continue; // Friday
      studentRows.forEach((st, k) => {
        const r = (k * 13 + i * 7) % 20;
        const status = r === 0 ? "absent" : r === 1 ? "late" : "present";
        rows.push({ studentId: st.id, day: d, status, inTime: status === "absent" ? null : status === "late" ? "08:07" : `07:${40 + ((k + i) % 18)}`, device: "মেইন গেট" });
      });
      staffRows.forEach((sf, k) => {
        const late = (k + i) % 9 === 0;
        rows.push({ staffId: sf.id, day: d, status: late ? "late" : "present", inTime: late ? "08:09" : `07:${35 + ((k * 3 + i) % 20)}`, outTime: "14:10", device: "শিক্ষক কক্ষ" });
      });
    }
    await db.insert(s.attendance).values(rows);
    console.log("• added two weeks of attendance");
  }

  if (await isEmpty(s.homework)) {
    const karim = staffRows.find((x) => x.subject === "গণিত");
    await db.insert(s.homework).values([
      { classLevel: 7, section: "ক", subject: "গণিত", title: "অনুশীলনী ৫.২ — সমাধান কর", body: "১ থেকে ৮ নম্বর প্রশ্ন খাতায় সমাধান কর।", dueAt: new Date(`${day(1)}T21:00:00+06:00`), staffId: karim?.id },
      { classLevel: 7, section: "ক", subject: "গণিত", title: "জ্যামিতি চিত্র অঙ্কন", dueAt: new Date(`${day(-3)}T21:00:00+06:00`), staffId: karim?.id },
    ]);
    console.log("• added homework");
  }

  if (await isEmpty(s.books)) {
    const list = [
      ["হাজার বছর ধরে", "জহির রায়হান", "গল্প ও উপন্যাস", 4],
      ["ঠাকুরমার ঝুলি", "দক্ষিণারঞ্জন মিত্র মজুমদার", "গল্প ও উপন্যাস", 6],
      ["আমার বন্ধু রাশেদ", "মুহম্মদ জাফর ইকবাল", "ইতিহাস ও মুক্তিযুদ্ধ", 5],
      ["বিজ্ঞানের মজার খেলা", "[লেখক]", "বিজ্ঞান", 3],
      ["The Jungle Book", "Rudyard Kipling", "ইংরেজি বই", 2],
      ["গণিত সহায়িকা — ৭ম", "[লেখক]", "পাঠ্যবই ও সহায়ক", 10],
    ] as const;
    const bookRows = await db
      .insert(s.books)
      .values(list.map(([title, author, category, copies], i) => ({ code: `BK-${String(i + 1).padStart(6, "0")}`, title, author, category, copies })))
      .returning();
    const by = (code: string) => studentRows.find((x) => x.studentCode === code)!.id;
    await db.insert(s.bookLoans).values([
      { bookId: bookRows[0].id, studentId: by("SS-2022-0418"), issuedOn: day(-7), dueOn: day(7) },
      { bookId: bookRows[1].id, studentId: by("SS-2022-0405"), issuedOn: day(-14), dueOn: day(0) },
      { bookId: bookRows[3].id, studentId: by("SS-2022-0404"), issuedOn: day(-24), dueOn: day(-10) },
      { bookId: bookRows[4].id, studentId: by("SS-2021-0303"), issuedOn: day(-17), dueOn: day(-3) },
      { bookId: bookRows[2].id, studentId: by("SS-2022-0419"), issuedOn: day(-20), dueOn: day(-6), returnedOn: day(-2), fine: 8 },
    ]);
    console.log("• added library books and loans");
  }

  if (await isEmpty(s.complaints)) {
    const year = day(0).slice(0, 4);
    const zahid = staffRows.find((x) => x.name === "জাহিদ হাসান")?.id;
    const mahir = studentRows.find((x) => x.studentCode === "SS-2022-0406")?.id;
    const rafi = studentRows.find((x) => x.studentCode === "SS-2022-0418")?.id;
    const rows = await db
      .insert(s.complaints)
      .values([
        { trackingNo: `CMP-${year}-0001`, target: "teacher", aboutStaffId: zahid, aboutName: "জাহিদ হাসান", subject: "ক্লাসে নিয়মিত দেরিতে আসেন", body: "গত দুই সপ্তাহে ইতিহাস ক্লাস অন্তত পাঁচ দিন ১৫–২০ মিনিট দেরিতে শুরু হয়েছে।", submittedBy: "অভিভাবক", status: "investigating" },
        { trackingNo: `CMP-${year}-0002`, target: "head", aboutName: "প্রধান শিক্ষক", subject: "ভর্তি ফি নিয়ে অস্বচ্ছতা", body: "রসিদের পরিমাণের চেয়ে বেশি টাকা নেওয়া হয়েছে বলে অভিযোগ।", submittedBy: "অভিভাবক", status: "new" },
        { trackingNo: `CMP-${year}-0003`, target: "student", aboutStudentId: mahir, aboutName: "মাহির চৌধুরী (৭ম)", subject: "সহপাঠীকে উত্যক্ত করা", body: "টিফিনের সময় একজন সহপাঠীকে বারবার উত্যক্ত করেছে।", submittedBy: "শিক্ষক", status: "guardian_informed" },
        { trackingNo: `CMP-${year}-0004`, target: "student", aboutStudentId: rafi, aboutName: "রাফি আহমেদ (৭ম)", subject: "লাইব্রেরির বই নষ্ট করা", body: "ফেরত দেওয়া বইয়ের কয়েকটি পাতা ছেঁড়া পাওয়া গেছে।", submittedBy: "শিক্ষক", status: "resolved" },
      ])
      .returning();
    await db.insert(s.complaintEvents).values([
      { complaintId: rows[0].id, note: "তদন্ত শুরু হয়েছে", status: "investigating" },
      { complaintId: rows[2].id, note: "অভিভাবক সভার তারিখ নির্ধারণ করা হয়েছে", status: "guardian_informed" },
      { complaintId: rows[3].id, note: "অভিভাবক জরিমানা পরিশোধ করেছেন — নিষ্পত্তি", status: "resolved" },
    ]);
    console.log("• added complaints");
  }

  if (await isEmpty(s.events)) {
    await db.insert(s.events).values([
      { title: "শিক্ষক সভা", place: "কনফারেন্স রুম", startsAt: new Date(`${day(0)}T09:00:00+06:00`) },
      { title: "৯ম শ্রেণির অভিভাবক মিটিং", place: "অডিটোরিয়াম", startsAt: new Date(`${day(0)}T11:30:00+06:00`) },
      { title: "বার্ষিক ফলাফল অনুমোদন", place: "প্রধান শিক্ষকের কক্ষ", startsAt: new Date(`${day(0)}T16:00:00+06:00`) },
    ]);
    console.log("• added today's events");
  }

  if (await isEmpty(s.admissionApplications)) {
    await db.insert(s.admissionApplications).values({
      applicationNo: `ADM-${Number(day(0).slice(0, 4)) + 1}-0001`, studentName: "সামিয়া রহমান", classLevel: 6, guardianName: "রহমান সাহেব", guardianPhone: "01722000001",
      data: { nameEn: "Samia Rahman", gender: "মেয়ে", previousSchool: "[স্কুলের নাম]" },
    });
    console.log("• added an admission application");
  }

  if (await isEmpty(s.notices)) {
    await db.insert(s.notices).values([
      { title: "বার্ষিক পরীক্ষার সময়সূচি প্রকাশ", category: "পরীক্ষা", channels: ["website", "app"], publishedAt: new Date(Date.now() - 864e5) },
      { title: "আগামী শিক্ষাবর্ষে ভর্তি বিজ্ঞপ্তি", category: "ভর্তি", publishedAt: new Date(Date.now() - 3 * 864e5) },
      { title: "বিজয় দিবস উদযাপন অনুষ্ঠানসূচি", category: "অনুষ্ঠান", channels: ["website", "app"], publishedAt: new Date(Date.now() - 6 * 864e5) },
      { title: "শীতকালীন ছুটির নোটিশ", category: "ছুটি", channels: ["website", "app"], publishedAt: new Date(Date.now() - 10 * 864e5) },
    ]);
    console.log("• added notices");
  }

  if (await isEmpty(s.committeeMembers)) {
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
    await db.insert(s.committeeMembers).values(roles.map((role, i) => ({ role, name: "[নাম]", sortOrder: i })));
    console.log("• added committee placeholders");
  }

  // Demo bKash/Nagad numbers so the online-payment form shows (super admin replaces them).
  await db
    .insert(s.siteContent)
    .values([
      { key: "fee.bkash", value: "01800000000" },
      { key: "fee.nagad", value: "01900000000" },
    ])
    .onConflictDoNothing();

  console.log(`
Demo logins (password: ${DEMO_PASSWORD})
  01700000001  প্রধান শিক্ষক (school admin)   → /admin
  01700000002  শিক্ষক মো. করিম                → /teacher
  01700000005  শিক্ষক নাসরিন (অভিযোগ দায়িত্ব)  → /teacher, /admin/complaints
  01700000003  সভাপতি                         → /admin/complaints
  01700000004  অফিস সহকারী (staff)            → /admin
  01711000000  অভিভাবক আহমেদ সাহেব            → /app`);
}

function finish() {
  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e?.cause ?? e);
  process.exit(1);
});
