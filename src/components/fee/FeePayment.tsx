"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import { PictureSlot } from "@/components/ui/PictureSlot";
import { CLASS_LABELS } from "@/components/home/data";
import { publicFeeLookup, requestPaymentPublic, type PublicFeeState } from "@/lib/actions/guardian";
import { formatTaka, toBn } from "@/lib/bn";
import { bnDate } from "@/lib/dates";
import { MobilePayFields, type PayNumbers } from "./MobilePayFields";

export function FeePayment({ numbers, lateNote }: { numbers: PayNumbers; lateNote: string }) {
  const [found, lookup, looking] = useActionState<PublicFeeState, FormData>(publicFeeLookup, {});
  const [sent, send, sending] = useActionState<PublicFeeState, FormData>(requestPaymentPublic, {});
  const st = found.student;
  const total = st ? st.bills.reduce((a, b) => a + b.due, 0) : 0;

  return (
    <>
      <Card className="flex flex-[999_1_560px] flex-col gap-[22px]">
        <form action={lookup} className="flex flex-wrap items-end gap-3">
          <TextField label="শিক্ষার্থী আইডি" name="code" placeholder="SS-2026-0001" required defaultValue={st?.code} className="flex-[1_1_260px]" />
          <TextField label="অভিভাবকের মোবাইল" name="phone" placeholder="01XXXXXXXXX" inputMode="tel" required defaultValue={st?.phone} className="flex-[1_1_200px]" />
          <Button type="submit" variant="dark" className="h-[50px] px-[22px]" disabled={looking}>
            {looking ? "খোঁজা হচ্ছে…" : "বকেয়া দেখুন"}
          </Button>
        </form>
        {found.error && (
          <p role="alert" className="m-0 text-sm font-semibold text-[#B91C1C]">
            {found.error}
          </p>
        )}

        {st && (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center gap-3.5 rounded-2xl bg-canvas px-4 py-3.5">
              <PictureSlot label="ছবি" className="size-[52px] rounded-[14px] text-[11px]" />
              <div>
                <div className="text-[17px] font-bold">{st.name}</div>
                <div className="text-sm text-muted">
                  {CLASS_LABELS[st.classLevel - 1]} শ্রেণি · শাখা {st.section}
                  {st.roll != null && ` · রোল ${toBn(st.roll)}`}
                </div>
              </div>
            </div>

            {st.bills.length === 0 ? (
              <p className="m-0 rounded-2xl bg-success-soft px-4 py-3 font-semibold text-[#166534]">কোনো বকেয়া নেই। ধন্যবাদ!</p>
            ) : (
              <ul className="m-0 list-none p-0">
                {st.bills.map((d, i) => (
                  <li key={i} className="flex items-center gap-3 border-b border-divider px-1 py-3.5 text-base">
                    <span className="flex-1">
                      <span className="block font-semibold">{d.title}</span>
                      {d.dueDate && <span className="block text-[13px] text-muted">শেষ তারিখ {bnDate(d.dueDate)}</span>}
                    </span>
                    <b>{formatTaka(d.due)}</b>
                  </li>
                ))}
              </ul>
            )}
            {st.pending > 0 && (
              <p className="m-0 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink">
                {toBn(st.pending)}টি পেমেন্ট অফিসের যাচাইয়ের অপেক্ষায় আছে। যাচাই হলে বকেয়া কমে যাবে।
              </p>
            )}

            {total > 0 &&
              (sent.ok ? (
                <div role="status" className="rounded-[14px] bg-success-soft p-4 font-semibold leading-relaxed text-[#166534]">
                  {sent.ok}
                </div>
              ) : (
                <form action={send} className="flex flex-col gap-3.5">
                  <input type="hidden" name="code" value={st.code} />
                  <input type="hidden" name="phone" value={st.phone} />
                  <h2 className="text-lg">মোবাইল ব্যাংকিংয়ে পরিশোধ</h2>
                  <MobilePayFields numbers={numbers} total={total} />
                  {sent.error && (
                    <p role="alert" className="m-0 text-sm font-semibold text-[#B91C1C]">
                      {sent.error}
                    </p>
                  )}
                  {numbers.length > 0 && (
                    <Button type="submit" variant="accent" className="h-[54px] rounded-[14px] text-[17px]" disabled={sending}>
                      {sending ? "জমা হচ্ছে…" : "পেমেন্টের তথ্য জমা দিন"}
                    </Button>
                  )}
                </form>
              ))}
          </div>
        )}
      </Card>

      <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
        <Card className="flex flex-col gap-3.5 border-0 bg-brand text-white">
          <div className="text-on-brand">মোট বকেয়া</div>
          <div className="font-display text-[44px] leading-none font-extrabold" aria-live="polite">
            {formatTaka(total)}
          </div>
          <div className="text-sm text-on-brand">{st ? `${toBn(st.bills.length)}টি বিল · ${st.name}` : "আইডি ও মোবাইল নম্বর দিয়ে বকেয়া দেখুন"}</div>
        </Card>
        <div className="rounded-[20px] bg-warn-soft px-5 py-[18px] text-[15px] leading-[1.7] text-warn-ink">
          <b>বিলম্ব ফি:</b> {lateNote}
        </div>
        <div className="rounded-[20px] border border-line bg-white px-5 py-[18px] text-[15px] leading-[1.7] text-body">
          স্কুল কখনো আপনার পিন বা OTP জানতে চায় না। শুধু ট্রানজেকশন আইডি দিন।
        </div>
      </aside>
    </>
  );
}
