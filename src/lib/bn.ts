const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Convert ASCII digits in a value to Bangla digits. */
export function toBn(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Format an amount as Bangladeshi Taka with Bangla digits, e.g. ৳ ১,৫০০ */
export function formatTaka(amount: number): string {
  return "৳ " + toBn(amount.toLocaleString("en-IN"));
}
