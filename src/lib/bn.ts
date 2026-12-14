const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Convert ASCII digits in a value to Bangla digits. */
export function toBn(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Format an amount as Bangladeshi Taka with Bangla digits, e.g. ৳ ১,৫০০ */
export function formatTaka(amount: number): string {
  return "৳ " + toBn(amount.toLocaleString("en-IN"));
}

/** Large amounts in lakh: ৳ ১৪.৬ লাখ; smaller ones as formatTaka. */
export function formatTakaShort(amount: number): string {
  if (Math.abs(amount) < 100000) return formatTaka(amount);
  const lakh = amount / 100000;
  return `৳ ${toBn(lakh >= 100 ? Math.round(lakh) : lakh.toFixed(1).replace(/\.0$/, ""))} লাখ`;
}
