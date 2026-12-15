/**
 * Database schema. One installation (one database, one domain) serves one school.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const roleEnum = pgEnum("role", ["super_admin", "school_admin", "teacher", "staff", "guardian", "president"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["present", "absent", "late", "leave"]);

/** The school this installation belongs to. Exactly one row. */
export const schoolProfile = pgTable("school_profile", {
  id: id(),
  name: text("name").notNull(),
  nameEn: text("name_en"),
  tagline: text("tagline").notNull().default("১ম – ১০ম শ্রেণি"),
  eiin: text("eiin"),
  established: text("established"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  area: text("area"),
  logoUrl: text("logo_url"),
  brandColor: text("brand_color").notNull().default("#4F46E5"),
  /** Free-form settings (feature switches, fee rules, SMS sender, …). */
  settings: jsonb("settings").notNull().default({}),
  createdAt: createdAt(),
});

/** Editable website text, looked up by key (e.g. `home.hero.title`). */
export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  /** Where the text appears, shown to the editor. */
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: id(),
    /** Login ID: mobile number, 11 digits (see lib/phone.ts). */
    phone: text("phone"),
    email: text("email"),
    name: text("name").notNull(),
    role: roleEnum("role").notNull(),
    /** Extra duties, e.g. "complaints" for the complaint-handling teacher. */
    permissions: jsonb("permissions").$type<string[]>().notNull().default([]),
    passwordHash: text("password_hash").notNull(),
    active: boolean("active").notNull().default(true),
    /** Self-registered teacher/staff login waiting for the school admin's approval; cannot sign in yet. */
    pending: boolean("pending").notNull().default(false),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_unique").on(sql`lower(${t.email})`), uniqueIndex("users_phone_unique").on(t.phone)],
);

export const sessions = pgTable("sessions", {
  /** SHA-256 of the cookie token; the raw token is never stored. */
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

export const students = pgTable(
  "students",
  {
    id: id(),
    studentCode: text("student_code").notNull(),
    name: text("name").notNull(),
    nameEn: text("name_en"),
    classLevel: integer("class_level").notNull(),
    section: text("section").notNull().default("ক"),
    roll: integer("roll"),
    gender: text("gender"),
    dateOfBirth: date("date_of_birth"),
    guardianName: text("guardian_name"),
    guardianPhone: text("guardian_phone"),
    guardianUserId: uuid("guardian_user_id").references(() => users.id, { onDelete: "set null" }),
    address: text("address"),
    photoUrl: text("photo_url"),
    status: text("status").notNull().default("active"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("students_code_unique").on(t.studentCode),
    index("students_class_idx").on(t.classLevel, t.section),
  ],
);

export const staff = pgTable("staff", {
  id: id(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  subject: text("subject"),
  /** Shown as a filter on the website: প্রশাসন, বিজ্ঞান, ভাষা, মানবিক … */
  department: text("department"),
  qualification: text("qualification"),
  /** ID used on the ID card and by the gate device, e.g. T3311260001. */
  staffCode: text("staff_code").unique(),
  kind: text("kind").notNull().default("teacher"),
  phone: text("phone"),
  email: text("email"),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const committeeMembers = pgTable("committee_members", {
  id: id(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  phone: text("phone"),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const notices = pgTable("notices", {
  id: id(),
  title: text("title").notNull(),
  body: text("body"),
  category: text("category"),
  /** Who it is for, e.g. "all", "guardians", "teachers", "class:7". */
  audience: text("audience").notNull().default("all"),
  /** Requested channels: "website", "app", "sms". */
  channels: jsonb("channels").$type<string[]>().notNull().default(["website"]),
  pinned: boolean("pinned").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
});

export const feeInvoices = pgTable("fee_invoices", {
  id: id(),
  studentId: uuid("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  /** Whole taka. */
  amount: integer("amount").notNull(),
  dueDate: date("due_date"),
  paidAmount: integer("paid_amount").notNull().default(0),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  method: text("method"),
  receiptNo: text("receipt_no"),
  createdAt: createdAt(),
});

/** Money received; each payment is spread over the student's oldest unpaid invoices. */
export const feePayments = pgTable("fee_payments", {
  id: id(),
  studentId: uuid("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  method: text("method").notNull(),
  receiptNo: text("receipt_no").notNull().unique(),
  receivedBy: uuid("received_by").references(() => users.id, { onDelete: "set null" }),
  note: text("note"),
  paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Standard fees by class range, shown in the fee structure and offered when raising bills. */
export const feeRates = pgTable("fee_rates", {
  id: id(),
  title: text("title").notNull(),
  classFrom: integer("class_from").notNull(),
  classTo: integer("class_to").notNull(),
  amount: integer("amount").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const exams = pgTable("exams", {
  id: id(),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  startsOn: date("starts_on"),
  endsOn: date("ends_on"),
  resultsPublished: boolean("results_published").notNull().default(false),
  /** Withhold admit cards from students with unpaid bills. */
  holdAdmitOnDues: boolean("hold_admit_on_dues").notNull().default(true),
  admitPublished: boolean("admit_published").notNull().default(false),
  createdAt: createdAt(),
});

export const examSchedule = pgTable("exam_schedule", {
  id: id(),
  examId: uuid("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  day: date("day").notNull(),
  subject: text("subject").notNull(),
  classFrom: integer("class_from").notNull().default(1),
  classTo: integer("class_to").notNull().default(10),
  startTime: text("start_time").notNull().default("10:00"),
  endTime: text("end_time").notNull().default("13:00"),
  createdAt: createdAt(),
});

/** Exam halls; students are seated automatically, two classes side by side. */
export const examRooms = pgTable("exam_rooms", {
  id: id(),
  examId: uuid("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  invigilators: text("invigilators"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

/** Subjects taught, with the class range and how the 100 marks are split. */
export const subjects = pgTable("subjects", {
  id: id(),
  name: text("name").notNull(),
  classFrom: integer("class_from").notNull().default(1),
  classTo: integer("class_to").notNull().default(10),
  writtenMax: integer("written_max").notNull().default(70),
  mcqMax: integer("mcq_max").notNull().default(30),
  /** Index into the subject colour palette. */
  color: integer("color").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

/** One period of the weekly class routine. day 0 = Saturday … 5 = Thursday. */
export const routineSlots = pgTable(
  "routine_slots",
  {
    id: id(),
    classLevel: integer("class_level").notNull(),
    section: text("section").notNull().default("ক"),
    day: integer("day").notNull(),
    period: integer("period").notNull(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    staffId: uuid("staff_id").references(() => staff.id, { onDelete: "set null" }),
    room: text("room"),
  },
  (t) => [uniqueIndex("routine_slot_unique").on(t.classLevel, t.section, t.day, t.period)],
);

export const homework = pgTable("homework", {
  id: id(),
  classLevel: integer("class_level").notNull(),
  section: text("section").notNull().default("ক"),
  subject: text("subject").notNull(),
  title: text("title").notNull(),
  body: text("body"),
  dueAt: timestamp("due_at", { withTimezone: true }),
  staffId: uuid("staff_id").references(() => staff.id, { onDelete: "set null" }),
  notifyGuardians: boolean("notify_guardians").notNull().default(true),
  createdAt: createdAt(),
});

export const books = pgTable("books", {
  id: id(),
  /** Barcode, e.g. BK-000001. */
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  author: text("author"),
  category: text("category").notNull().default("অন্যান্য"),
  copies: integer("copies").notNull().default(1),
  createdAt: createdAt(),
});

export const bookLoans = pgTable("book_loans", {
  id: id(),
  bookId: uuid("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  studentId: uuid("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  issuedOn: date("issued_on").notNull(),
  dueOn: date("due_on").notNull(),
  returnedOn: date("returned_on"),
  /** Late fine charged on return, whole taka. */
  fine: integer("fine").notNull().default(0),
  createdAt: createdAt(),
});

/** Payments a guardian reports (bKash/Nagad/Rocket transaction ID), checked by the office. */
export const paymentRequests = pgTable("payment_requests", {
  id: id(),
  studentId: uuid("student_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  method: text("method").notNull(),
  trxId: text("trx_id").notNull(),
  payerPhone: text("payer_phone"),
  /** pending | approved | rejected */
  status: text("status").notNull().default("pending"),
  paymentId: uuid("payment_id").references(() => feePayments.id, { onDelete: "set null" }),
  reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/** Today's agenda on the dashboard. */
export const events = pgTable("events", {
  id: id(),
  title: text("title").notNull(),
  place: text("place"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

export const marks = pgTable(
  "marks",
  {
    id: id(),
    examId: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    written: integer("written"),
    mcq: integer("mcq"),
    practical: integer("practical"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("marks_unique").on(t.examId, t.studentId, t.subject)],
);

export const attendance = pgTable(
  "attendance",
  {
    id: id(),
    studentId: uuid("student_id").references(() => students.id, { onDelete: "cascade" }),
    staffId: uuid("staff_id").references(() => staff.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    status: attendanceStatusEnum("status").notNull(),
    /** HH:MM, Asia/Dhaka. */
  inTime: text("in_time"),
    outTime: text("out_time"),
    device: text("device"),
    createdAt: createdAt(),
  },
  (t) => [
    index("attendance_day_idx").on(t.day),
    uniqueIndex("attendance_student_day").on(t.studentId, t.day),
    uniqueIndex("attendance_staff_day").on(t.staffId, t.day),
  ],
);

export const complaints = pgTable("complaints", {
  id: id(),
  /** Given to the person who complained, e.g. CMP-2026-0001. */
  trackingNo: text("tracking_no").unique(),
  target: text("target").notNull(),
  aboutName: text("about_name"),
  aboutStaffId: uuid("about_staff_id").references(() => staff.id, { onDelete: "set null" }),
  aboutStudentId: uuid("about_student_id").references(() => students.id, { onDelete: "set null" }),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  submittedBy: text("submitted_by"),
  contact: text("contact"),
  anonymous: boolean("anonymous").notNull().default(false),
  status: text("status").notNull().default("new"),
  createdAt: createdAt(),
});

/** What happened to a complaint: notes, hearings, decisions. */
export const complaintEvents = pgTable("complaint_events", {
  id: id(),
  complaintId: uuid("complaint_id")
    .notNull()
    .references(() => complaints.id, { onDelete: "cascade" }),
  note: text("note").notNull(),
  status: text("status"),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

export const admissionApplications = pgTable("admission_applications", {
  id: id(),
  /** Given to the applicant, e.g. ADM-2027-0001. */
  applicationNo: text("application_no").unique(),
  studentName: text("student_name").notNull(),
  classLevel: integer("class_level").notNull(),
  guardianName: text("guardian_name"),
  guardianPhone: text("guardian_phone"),
  data: jsonb("data").notNull().default({}),
  status: text("status").notNull().default("new"),
  createdAt: createdAt(),
});

/** Every change made through the super-admin data editor is recorded here. */
export const auditLog = pgTable("audit_log", {
  id: id(),
  userId: uuid("user_id"),
  action: text("action").notNull(),
  tableName: text("table_name").notNull(),
  rowId: text("row_id"),
  changes: jsonb("changes"),
  createdAt: createdAt(),
});

export type School = typeof schoolProfile.$inferSelect;
export type User = typeof users.$inferSelect;
export type Role = (typeof roleEnum.enumValues)[number];
