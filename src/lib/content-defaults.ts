/**
 * Website text the super admin can change (table `site_content`). Each key has
 * a default, used until a row exists, and a note on where it appears.
 * Paragraphs in long texts are separated by a blank line.
 */
export const CONTENT_DEFAULTS = {
  "home.hero.badge": { value: "২০২৭ শিক্ষাবর্ষে ভর্তি চলছে", description: "হোমপেজ: শিরোনামের উপরের ব্যাজ (খালি রাখলে লুকাবে)" },
  "home.hero.title1": { value: "শেখা হোক আনন্দের,", description: "হোমপেজ: বড় শিরোনামের প্রথম লাইন" },
  "home.hero.title2": { value: "পরিচালনা হোক স্মার্ট", description: "হোমপেজ: বড় শিরোনামের রঙিন দ্বিতীয় লাইন" },
  "home.hero.text": {
    value: "ভর্তি থেকে ফলাফল, হাজিরা থেকে ফি — স্কুলের সব কাজ এক প্ল্যাটফর্মে। অভিভাবক মোবাইল অ্যাপেই দেখবেন সন্তানের প্রতিদিনের অগ্রগতি।",
    description: "হোমপেজ: শিরোনামের নিচের লেখা",
  },
  "home.stat1.value": { value: "[সংখ্যা]+", description: "হোমপেজ: ১ম পরিসংখ্যানের সংখ্যা" },
  "home.stat1.label": { value: "শিক্ষার্থী", description: "হোমপেজ: ১ম পরিসংখ্যানের নাম" },
  "home.stat2.value": { value: "[সংখ্যা]", description: "হোমপেজ: ২য় পরিসংখ্যানের সংখ্যা" },
  "home.stat2.label": { value: "অভিজ্ঞ শিক্ষক", description: "হোমপেজ: ২য় পরিসংখ্যানের নাম" },
  "home.stat3.value": { value: "[হার]%", description: "হোমপেজ: ৩য় পরিসংখ্যানের সংখ্যা" },
  "home.stat3.label": { value: "SSC পাসের হার", description: "হোমপেজ: ৩য় পরিসংখ্যানের নাম" },
  "committee.term": { value: "[শুরু] – [শেষ]", description: "কমিটি পাতা: কমিটির মেয়াদ" },
  "committee.president.name": { value: "[সভাপতির নাম]", description: "কমিটি পাতা: সভাপতির নাম" },
  "committee.president.heading": { value: "প্রতিটি শিশু যেন আলোকিত মানুষ হয়ে ওঠে", description: "কমিটি পাতা: সভাপতির বাণীর শিরোনাম" },
  "committee.president.message": {
    value:
      "প্রিয় অভিভাবক, শিক্ষার্থী ও শুভানুধ্যায়ী — আপনাদের সবাইকে আন্তরিক শুভেচ্ছা। আমাদের লক্ষ্য শুধু ভালো ফলাফল নয়; আমরা চাই প্রতিটি শিশু সৎ, দায়িত্বশীল ও দেশপ্রেমিক মানুষ হিসেবে গড়ে উঠুক।\n\nপ্রযুক্তির এই যুগে স্কুলকে আমরা স্মার্ট করেছি, যাতে অভিভাবক সহজেই সন্তানের অগ্রগতি জানতে পারেন এবং যেকোনো সমস্যা সরাসরি জানাতে পারেন। আপনার প্রতিটি মতামত ও অভিযোগ আমরা গুরুত্বের সাথে দেখি।\n\nআসুন, শিক্ষক, অভিভাবক ও কমিটি একসাথে কাজ করে আমাদের সন্তানদের জন্য একটি নিরাপদ ও আনন্দময় শিক্ষাঙ্গন গড়ে তুলি।",
    description: "কমিটি পাতা: সভাপতির বাণী (অনুচ্ছেদের মাঝে একটি খালি লাইন)",
  },
  "committee.head.name": { value: "[প্রধান শিক্ষকের নাম]", description: "কমিটি পাতা: প্রধান শিক্ষকের নাম" },
  "committee.head.message": {
    value:
      "আমাদের শিক্ষকরা প্রতিটি শিক্ষার্থীকে আলাদা করে চেনেন ও যত্ন নেন। নিয়মিত মূল্যায়ন, অভিভাবকের সাথে যোগাযোগ আর আধুনিক পাঠদানের মাধ্যমে আমরা প্রতিটি শিশুর সম্ভাবনা বিকশিত করতে প্রতিশ্রুতিবদ্ধ।",
    description: "কমিটি পাতা: প্রধান শিক্ষকের বাণী",
  },
  "admission.office_hours": { value: "সকাল ৯টা–বিকাল ৪টা", description: "ভর্তি পাতা: অফিস সময়" },
  "admission.open": { value: "হ্যাঁ", description: "ভর্তি পাতা: অনলাইন আবেদন চালু? (হ্যাঁ / না)" },
  "admission.session": { value: "২০২৭", description: "ভর্তি পাতা: কোন শিক্ষাবর্ষের ভর্তি" },
  "admission.date_start": { value: "[তারিখ]", description: "ভর্তি পাতা: আবেদন শুরু" },
  "admission.date_end": { value: "[তারিখ]", description: "ভর্তি পাতা: আবেদনের শেষ তারিখ" },
  "admission.date_exam": { value: "[তারিখ]", description: "ভর্তি পাতা: ভর্তি পরীক্ষা / লটারি" },
  "admission.date_result": { value: "[তারিখ]", description: "ভর্তি পাতা: ফলাফল প্রকাশ" },
  "admission.fee": { value: "[পরিমাণ]", description: "ভর্তি পাতা: আবেদন ফি (টাকা)" },
  "fee.bkash": { value: "[বিকাশ মার্চেন্ট নম্বর]", description: "ফি পাতা ও অভিভাবক অ্যাপ: বিকাশে টাকা পাঠানোর নম্বর (খালি রাখলে বিকাশ দেখাবে না)" },
  "fee.nagad": { value: "[নগদ মার্চেন্ট নম্বর]", description: "ফি পাতা ও অভিভাবক অ্যাপ: নগদে টাকা পাঠানোর নম্বর (খালি রাখলে দেখাবে না)" },
  "fee.rocket": { value: "[রকেট মার্চেন্ট নম্বর]", description: "ফি পাতা ও অভিভাবক অ্যাপ: রকেটে টাকা পাঠানোর নম্বর (খালি রাখলে দেখাবে না)" },
  "fee.late_note": {
    value: "প্রতি মাসের ১৫ তারিখের পর বেতন দিলে [পরিমাণ] টাকা বিলম্ব ফি যোগ হবে।",
    description: "ফি পাতা: বিলম্ব ফি-র নিয়ম",
  },
  "admission.fee_note": {
    value: "আবেদন ফি স্কুল অফিসে বা স্কুলের বিকাশ নম্বরে দিন। বিকাশে দিলে ট্রানজেকশন আইডি লিখুন।",
    description: "ভর্তি পাতা: আবেদন ফি কীভাবে দেবেন",
  },
} as const satisfies Record<string, { value: string; description: string }>;

export type ContentKey = keyof typeof CONTENT_DEFAULTS;
