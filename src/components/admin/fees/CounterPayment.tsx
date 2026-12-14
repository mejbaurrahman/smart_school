"use client";

import { useActionState, useState } from "react";
import { Panel } from "@/components/admin/ui";
import { CLASS_LABELS } from "@/components/home/data";
import { useSchool } from "@/components/school/SchoolProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { lookupStudent, receivePayment, type LookupState, type PaymentState } from "@/lib/actions/fees";
import { formatTaka, toBn } from "@/lib/bn";
import { bnDate } from "@/lib/dates";
import { PAYMENT_METHODS } from "@/lib/fees-shared";

export function CounterPayment() {
  const school = useSchool();
  const [found, lookup, looking] = useActionState<LookupState, FormData>(lookupStudent, {});
  const [paid, pay, paying] = useActionState<PaymentState, FormData>(receivePayment, {});
  const [amount, setAmount] = useState("");
  const st = found.student;
  const receipt = paid.receipt && paid.receipt.code === st?.code ? paid.receipt : null;

  return (
    <Panel id="counter" className="flex flex-[1_1_320px] scroll-mt-6 flex-col gap-3.5">
      <h2 className="text-xl">কাউন্টারে ফি গ্রহণ</h2>
      <form action={lookup} className="flex items-end gap-2">
        <TextField compact label="শিক্ষার্থী আইডি" name="code" required placeholder="SS-2026-0001" className="flex-1" />
        <Button type="submit" size="sm" variant="outline" disabled={looking}>
          খুঁজুন
        </Button>
      </form>
      {found.error && <p role="alert" className="text-sm font-semibold text-[#B91C1C]">{found.error}</p>}

      {st && !receipt && (
        <>
          <div className="rounded-xl bg-canvas px-3.5 py-3 text-sm">
            <b>{st.name}</b> · {CLASS_LABELS[st.classLevel - 1]} ({st.section}) · বকেয়া <b>{formatTaka(st.due)}</b>
            {st.bills.length > 0 && (
              <ul className="mt-1.5 text-muted">
                {st.bills.map((b, i) => (
                  <li key={i}>
                    {b.title}: {formatTaka(b.due)}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {st.due > 0 ? (
            <form action={pay} className="flex flex-col gap-3.5">
              <input type="hidden" name="code" value={st.code} />
              <TextField
                compact
                label="পরিমাণ (টাকা)"
                name="amount"
                inputMode="numeric"
                required
                value={amount || String(st.due)}
                onChange={(e) => setAmount(e.target.value)}
              />
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
                মাধ্যম
                <select name="method" defaultValue={PAYMENT_METHODS[0]} className="min-h-[46px] rounded-xl border border-line-strong bg-white px-3 text-[15px] font-normal">
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              <Button type="submit" className="h-[50px]" disabled={paying}>
                {paying ? "গ্রহণ হচ্ছে…" : "গ্রহণ করুন"}
              </Button>
              {paid.error && <p role="alert" className="text-sm font-semibold text-[#B91C1C]">{paid.error}</p>}
            </form>
          ) : (
            <p className="text-sm font-semibold text-success">কোনো বকেয়া নেই।</p>
          )}
        </>
      )}

      {receipt && (
        <div role="status" className="flex flex-col gap-3">
          <div id="receipt" className="rounded-xl border border-line p-4 text-sm print:border-0">
            <div className="font-display text-lg font-bold">{school.name}</div>
            <div className="mb-2 text-muted">ফি রসিদ · {receipt.no}</div>
            <div className="flex justify-between"><span>শিক্ষার্থী</span><b>{receipt.name} ({receipt.code})</b></div>
            <div className="flex justify-between"><span>পরিমাণ</span><b>{formatTaka(receipt.amount)}</b></div>
            <div className="flex justify-between"><span>মাধ্যম</span><b>{receipt.method}</b></div>
            <div className="flex justify-between"><span>তারিখ</span><b>{bnDate(new Date(receipt.at))}</b></div>
            <div className="flex justify-between"><span>বাকি বকেয়া</span><b>{formatTaka(receipt.remaining)}</b></div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => window.print()}>রসিদ প্রিন্ট</Button>
            <Button size="sm" variant="outline" onClick={() => location.reload()}>পরের শিক্ষার্থী</Button>
          </div>
        </div>
      )}
    </Panel>
  );
}
