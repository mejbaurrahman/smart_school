import { Icon } from "@/components/ui/Icon";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { QrCode } from "@/components/ui/QrCode";
import { CLASS_LABELS } from "@/components/home/data";
import { toBn } from "@/lib/bn";
import { formatPhone } from "@/lib/phone";
import type { PublicSchool } from "@/lib/school-types";

export type IdCardStudent = {
  studentCode: string;
  name: string;
  nameEn: string | null;
  classLevel: number;
  section: string;
  roll: number | null;
  guardianPhone: string | null;
};

const card = "flex h-[516px] w-[324px] flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_16px_40px_rgba(16,25,53,.16)] print:break-inside-avoid print:shadow-none print:border print:border-line";

/** Front and back of a student ID card. The QR holds only the student ID. */
export function IdCard({ school, student, accent, session }: { school: PublicSchool; student: IdCardStudent; accent: string; session: string }) {
  return (
    <>
      <div className={card} aria-label={`${student.name}: কার্ডের সামনের দিক`}>
        <div className="flex items-center gap-2.5 px-5 pb-16 pt-5 text-white" style={{ background: accent }}>
          <span className="flex size-9 items-center justify-center rounded-[10px] bg-white/20">
            <Icon name="graduation" size={20} />
          </span>
          <div>
            <div className="font-display text-lg font-extrabold leading-[1.1]">{school.name}</div>
            <div className="text-[11px] opacity-85">শিক্ষার্থী পরিচয়পত্র · {toBn(session)}</div>
          </div>
        </div>
        <div className="mx-auto -mt-12 box-border size-[104px] overflow-hidden rounded-3xl border-[5px] border-white">
          <PictureSlot label="ছবি" className="size-full text-[11px]" />
        </div>
        <div className="px-5 pt-3 text-center">
          <div className="font-display text-[22px] font-extrabold">{student.name}</div>
          {student.nameEn && <div className="text-[13px] text-muted">{student.nameEn}</div>}
        </div>
        <dl className="m-0 grid grid-cols-2 gap-x-3.5 gap-y-2.5 px-6 py-4 text-[13px]">
          {[
            ["শ্রেণি", `${CLASS_LABELS[student.classLevel - 1]} (${student.section})`],
            ["রোল", student.roll === null ? "—" : toBn(student.roll)],
            ["আইডি", student.studentCode],
            ["শিক্ষাবর্ষ", toBn(session)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted">{k}</dt>
              <dd className="m-0 font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex items-center justify-between border-t border-dashed border-line-strong px-6 py-3 text-xs text-muted">
          <span>মেয়াদ: ৩১ ডিসেম্বর {toBn(session)}</span>
          <span className="font-display italic text-ink">প্রধান শিক্ষক</span>
        </div>
      </div>
      <div className={`${card} box-border items-center gap-4 px-6 pt-7`} aria-label={`${student.name}: কার্ডের পেছনের দিক`}>
        <div className="text-center text-[13px] text-muted">হাজিরা · লাইব্রেরি · ফি — স্ক্যান করুন</div>
        <div className="rounded-2xl border-2 p-2.5" style={{ borderColor: accent }}>
          <QrCode value={student.studentCode} label="শিক্ষার্থীর QR কোড" />
        </div>
        <div className="font-bold tracking-[1px]">{student.studentCode}</div>
        <div className="flex w-full flex-col gap-1.5 border-t border-divider pt-3.5 text-[13px]">
          <div className="flex justify-between">
            <span className="text-muted">জরুরি যোগাযোগ</span>
            <b>{student.guardianPhone ? toBn(formatPhone(student.guardianPhone)) : "—"}</b>
          </div>
          {school.phone && (
            <div className="flex justify-between">
              <span className="text-muted">স্কুল</span>
              <b>{school.phone}</b>
            </div>
          )}
        </div>
        <div className="mt-auto text-center text-[11px] leading-normal text-muted">
          কার্ডটি কেউ পেলে অনুগ্রহ করে স্কুল অফিসে জমা দিন।
          <br />
          {school.address}
        </div>
        <div className="h-2.5 w-[calc(100%+48px)] shrink-0" style={{ background: accent }} />
      </div>
    </>
  );
}
