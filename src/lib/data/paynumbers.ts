import "server-only";
import { getContent } from "@/lib/content";
import { normalizePhone } from "@/lib/phone";
import type { PayNumbers } from "@/components/fee/MobilePayFields";

/** The school's bKash / Nagad / Rocket numbers set by the super admin; unset ones are hidden. */
export async function payNumbers(): Promise<PayNumbers> {
  const c = await getContent();
  return (
    [
      ["বিকাশ", c("fee.bkash")],
      ["নগদ", c("fee.nagad")],
      ["রকেট", c("fee.rocket")],
    ] as const
  )
    .map(([method, raw]) => ({ method, number: normalizePhone(raw) ?? raw.trim() }))
    .filter((x) => x.number && !x.number.startsWith("["));
}
