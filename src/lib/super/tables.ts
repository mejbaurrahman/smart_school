import "server-only";
import { getTableColumns } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import * as s from "@/db/schema";

/** Tables the super admin can browse and edit, keyed by their SQL name. */
export const TABLES = {
  school_profile: { table: s.schoolProfile, label: "স্কুলের তথ্য", note: "একটি মাত্র সারি থাকবে — ওয়েবসাইটের নাম, ঠিকানা, রং এখান থেকে আসে। EIIN (৪–৮ অঙ্কের সংখ্যা) দিয়ে শিক্ষার্থী ও শিক্ষকের আইডি তৈরি হয়; এটি না দিলে নতুন শিক্ষার্থী বা শিক্ষক যোগ করা যাবে না।" },
  users: { table: s.users, label: "ব্যবহারকারী" },
  students: { table: s.students, label: "শিক্ষার্থী" },
  staff: { table: s.staff, label: "শিক্ষক ও স্টাফ" },
  committee_members: { table: s.committeeMembers, label: "পরিচালনা কমিটি" },
  notices: { table: s.notices, label: "নোটিশ" },
  fee_invoices: { table: s.feeInvoices, label: "ফি / ইনভয়েস" },
  fee_payments: { table: s.feePayments, label: "ফি আদায় (রসিদ)" },
  fee_rates: { table: s.feeRates, label: "ফি কাঠামো" },
  payment_requests: { table: s.paymentRequests, label: "অনলাইন পেমেন্ট (যাচাই)" },
  subjects: { table: s.subjects, label: "বিষয়" },
  routine_slots: { table: s.routineSlots, label: "ক্লাস রুটিন" },
  exams: { table: s.exams, label: "পরীক্ষা" },
  exam_schedule: { table: s.examSchedule, label: "পরীক্ষার সময়সূচি" },
  exam_rooms: { table: s.examRooms, label: "পরীক্ষার কক্ষ" },
  marks: { table: s.marks, label: "নম্বর" },
  attendance: { table: s.attendance, label: "হাজিরা" },
  homework: { table: s.homework, label: "হোমওয়ার্ক" },
  books: { table: s.books, label: "লাইব্রেরির বই" },
  book_loans: { table: s.bookLoans, label: "বই ইস্যু" },
  complaints: { table: s.complaints, label: "অভিযোগ" },
  complaint_events: { table: s.complaintEvents, label: "অভিযোগের কার্যক্রম" },
  events: { table: s.events, label: "অনুষ্ঠান / সময়সূচি" },
  admission_applications: { table: s.admissionApplications, label: "ভর্তি আবেদন" },
  sessions: { table: s.sessions, label: "লগইন সেশন", readOnly: true },
  audit_log: { table: s.auditLog, label: "অডিট লগ", readOnly: true },
} satisfies Record<string, { table: PgTable; label: string; note?: string; readOnly?: boolean }>;

export type TableKey = keyof typeof TABLES;

export function isTableKey(k: string): k is TableKey {
  return Object.hasOwn(TABLES, k);
}

export type FieldKind = "text" | "uuid" | "int" | "bool" | "timestamp" | "date" | "json" | "enum";

/** Serializable description of a column, used to build forms and parse input. */
export type FieldMeta = {
  key: string;
  name: string;
  kind: FieldKind;
  required: boolean;
  hasDefault: boolean;
  primary: boolean;
  options?: string[];
};

const KIND: Record<string, FieldKind> = {
  PgText: "text",
  PgUUID: "uuid",
  PgInteger: "int",
  PgBoolean: "bool",
  PgTimestamp: "timestamp",
  PgDateString: "date",
  PgJsonb: "json",
  PgEnumColumn: "enum",
};

export function fieldsOf(key: TableKey): FieldMeta[] {
  return Object.entries(getTableColumns(TABLES[key].table)).map(([k, c]) => ({
    key: k,
    name: c.name,
    kind: KIND[c.columnType] ?? "text",
    required: c.notNull,
    hasDefault: c.hasDefault,
    primary: c.primary,
    options: c.enumValues ? [...c.enumValues] : undefined,
  }));
}

/** Render a stored value as a string for forms and grids. */
export function toInput(f: FieldMeta, v: unknown): string {
  if (v === null || v === undefined) return "";
  if (f.kind === "timestamp" && v instanceof Date) return v.toISOString().slice(0, 16);
  if (f.kind === "json") return JSON.stringify(v, null, 2);
  return String(v);
}

/** Parse a form string back into a column value. Throws a Bangla message on bad input. */
export function fromInput(f: FieldMeta, raw: string | null): unknown {
  if (f.kind === "bool") return raw === "on" || raw === "true";
  const v = (raw ?? "").trim();
  if (v === "") {
    if (f.kind === "text" && f.required && !f.hasDefault) throw new Error(`"${f.name}" খালি রাখা যাবে না`);
    return f.required ? undefined : null;
  }
  switch (f.kind) {
    case "int": {
      const n = Number(v);
      if (!Number.isInteger(n)) throw new Error(`"${f.name}" পূর্ণসংখ্যা হতে হবে`);
      return n;
    }
    case "timestamp": {
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) throw new Error(`"${f.name}" সঠিক তারিখ-সময় নয়`);
      return d;
    }
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`"${f.name}" YYYY-MM-DD আকারে দিন`);
      return v;
    case "json":
      try {
        return JSON.parse(v);
      } catch {
        throw new Error(`"${f.name}" সঠিক JSON নয়`);
      }
    case "uuid":
      if (!/^[0-9a-f-]{36}$/i.test(v)) throw new Error(`"${f.name}" সঠিক আইডি (UUID) নয়`);
      return v;
    case "enum":
      if (!f.options?.includes(v)) throw new Error(`"${f.name}" এর মান সঠিক নয়`);
      return v;
    default:
      return v;
  }
}
