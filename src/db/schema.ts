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

export const roleEnum = pgEnum("role", ["super_admin", "school_admin", "teacher", "staff", "guardian"]);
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
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    role: roleEnum("role").notNull(),
    passwordHash: text("password_hash").notNull(),
    active: boolean("active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_unique").on(sql`lower(${t.email})`)],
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
  target: text("target").notNull(),
  aboutName: text("about_name"),
  aboutStudentId: uuid("about_student_id").references(() => students.id, { onDelete: "set null" }),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  submittedBy: text("submitted_by"),
  contact: text("contact"),
  anonymous: boolean("anonymous").notNull().default(false),
  status: text("status").notNull().default("new"),
  createdAt: createdAt(),
});

export const admissionApplications = pgTable("admission_applications", {
  id: id(),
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
