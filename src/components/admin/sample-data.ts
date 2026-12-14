/**
 * Sample data shown in the admin screens until a database is connected.
 * Every screen labels it "নমুনা ডেটা".
 */
export type FeeStatus = "paid" | "partial" | "due";

export type Student = {
  id: string;
  roll: string;
  name: string;
  cls: string;
  section: string;
  guardianPhone: string;
  attendance: number;
  fee: FeeStatus;
};

export const STUDENTS: Student[] = [
  { id: "SS-2022-0401", roll: "০১", name: "আয়েশা সিদ্দিকা", cls: "৭ম", section: "ক", guardianPhone: "০১৭১১-XXXXXX", attendance: 98, fee: "paid" },
  { id: "SS-2022-0402", roll: "০২", name: "ইমরান হোসেন", cls: "৭ম", section: "ক", guardianPhone: "০১৮১৯-XXXXXX", attendance: 94, fee: "paid" },
  { id: "SS-2022-0403", roll: "০৩", name: "জান্নাতুল ফেরদৌস", cls: "৭ম", section: "ক", guardianPhone: "০১৯১২-XXXXXX", attendance: 87, fee: "due" },
  { id: "SS-2022-0404", roll: "০৪", name: "তাহমিদ রহমান", cls: "৭ম", section: "ক", guardianPhone: "০১৫৫২-XXXXXX", attendance: 96, fee: "paid" },
  { id: "SS-2022-0405", roll: "০৫", name: "নাফিসা আক্তার", cls: "৭ম", section: "ক", guardianPhone: "০১৭৩০-XXXXXX", attendance: 91, fee: "partial" },
  { id: "SS-2022-0406", roll: "০৬", name: "মাহির চৌধুরী", cls: "৭ম", section: "ক", guardianPhone: "০১৬১১-XXXXXX", attendance: 79, fee: "due" },
  { id: "SS-2022-0418", roll: "১২", name: "রাফি আহমেদ", cls: "৭ম", section: "ক", guardianPhone: "০১৭১৫-XXXXXX", attendance: 92, fee: "paid" },
  { id: "SS-2022-0419", roll: "১৩", name: "সাদিয়া ইসলাম", cls: "৭ম", section: "ক", guardianPhone: "০১৮৪৪-XXXXXX", attendance: 95, fee: "paid" },
];

export const FEE_STATUS = {
  paid: { tone: "success", label: "পরিশোধিত" },
  partial: { tone: "warn", label: "আংশিক" },
  due: { tone: "danger", label: "বকেয়া" },
} as const;

export function findStudent(id: string) {
  return STUDENTS.find((s) => s.id === id);
}

/** Subjects with their teacher and colour chip (class routine, exams). */
export const SUBJECT_TEACHERS = [
  { subject: "গণিত", teacher: "মো. করিম", bg: "#E0E7FF", fg: "#3730A3" },
  { subject: "বাংলা", teacher: "নাসরিন আক্তার", bg: "#DCFCE7", fg: "#166534" },
  { subject: "ইংরেজি", teacher: "রবিউল ইসলাম", bg: "#FEF3C7", fg: "#92400E" },
  { subject: "বিজ্ঞান", teacher: "শাহানা বেগম", bg: "#E0F2FE", fg: "#075985" },
  { subject: "ইতিহাস ও সামাজিক", teacher: "জাহিদ হাসান", bg: "#FCE7F3", fg: "#9D174D" },
  { subject: "ডিজিটাল প্রযুক্তি", teacher: "তানজিলা রহমান", bg: "#EDE9FE", fg: "#5B21B6" },
  { subject: "ধর্ম শিক্ষা", teacher: "মাওলানা আব্দুল্লাহ", bg: "#CCFBF1", fg: "#115E59" },
  { subject: "শারীরিক শিক্ষা", teacher: "আরিফ হোসেন", bg: "#FFEDD5", fg: "#9A3412" },
];
