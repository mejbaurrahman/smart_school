export const PAYMENT_METHODS = ["কাউন্টারে নগদ", "বিকাশ", "নগদ", "রকেট", "কার্ড / ব্যাংক"] as const;

export const METHOD_COLORS: Record<string, string> = {
  "কাউন্টারে নগদ": "#101935",
  বিকাশ: "#E2136E",
  নগদ: "#F7941D",
  রকেট: "#8C3494",
  "কার্ড / ব্যাংক": "#4F46E5",
};

/** Mobile-banking methods a guardian can report a payment through (checked by the office). */
export const MOBILE_METHODS = ["বিকাশ", "নগদ", "রকেট"] as const;
