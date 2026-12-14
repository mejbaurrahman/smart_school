import { MCard } from "@/components/mobile/Shell";

/** Shown when the guardian's number is not on any student's record yet. */
export function NoChild() {
  return (
    <MCard>
      <h2 className="text-lg font-bold">কোনো শিক্ষার্থী যুক্ত নেই</h2>
      <p className="text-[15px] leading-relaxed text-muted">
        আপনার মোবাইল নম্বর এখনো কোনো শিক্ষার্থীর তথ্যে অভিভাবক হিসেবে যোগ করা হয়নি। স্কুল অফিসে যোগাযোগ করুন।
      </p>
    </MCard>
  );
}
