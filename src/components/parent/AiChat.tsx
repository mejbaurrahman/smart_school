"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

type Msg = { from: "me" | "ai"; body: ReactNode; key: number };

const FIRST: Msg[] = [
  { from: "me", key: 0, body: "সালোকসংশ্লেষণ কী? সহজ করে বুঝিয়ে দাও।" },
  {
    from: "ai",
    key: 1,
    body: (
      <>
        <p>সালোকসংশ্লেষণ হলো সেই প্রক্রিয়া, যেভাবে গাছ সূর্যের আলো ব্যবহার করে নিজের খাবার তৈরি করে।</p>
        <p className="rounded-xl bg-canvas px-3 py-2.5 text-sm">
          পানি + কার্বন ডাই-অক্সাইড <b>→ (সূর্যালোক)</b> গ্লুকোজ + অক্সিজেন
        </p>
        <p>
          এখানে পাতার <b>ক্লোরোফিল</b> আলো শোষণ করে — তাই পাতা সবুজ দেখায়। মনে রাখো: গাছ খাবারের সাথে আমাদের জন্য
          অক্সিজেনও তৈরি করে।
        </p>
        <p className="text-xs text-muted">সূত্র: বিজ্ঞান, অধ্যায় ৪</p>
      </>
    ),
  },
];

const SUGGESTIONS = ["একটা কুইজ দাও", "ছবি দিয়ে বোঝাও", "ইংরেজিতে বলো"];

/** Chat with sample messages. Not yet connected to a model: new questions get a placeholder reply. */
export function AiChat() {
  const [msgs, setMsgs] = useState<Msg[]>(FIRST);
  const [text, setText] = useState("");

  function ask(q: string) {
    const question = q.trim();
    if (!question) return;
    setMsgs((m) => [
      ...m,
      { from: "me", key: m.length, body: question },
      { from: "ai", key: m.length + 1, body: <p className="text-muted">নমুনা: AI সহায়ক এখনো সংযুক্ত হয়নি, তাই উত্তর দেওয়া যাচ্ছে না।</p> },
    ]);
    setText("");
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    ask(text);
  }

  return (
    <>
      <div className="flex flex-1 flex-col gap-3 p-4" role="log" aria-label="কথোপকথন" aria-live="polite">
        {msgs.map((m) =>
          m.from === "me" ? (
            <div key={m.key} className="max-w-[78%] self-end rounded-[18px_18px_4px_18px] bg-brand px-3.5 py-3 text-[15px] leading-relaxed text-white">
              {m.body}
            </div>
          ) : (
            <div key={m.key} className="flex max-w-[86%] flex-col gap-2 self-start rounded-[18px_18px_18px_4px] bg-white p-3.5 text-[15px] leading-[1.7]">
              {m.body}
            </div>
          ),
        )}
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              className="min-h-10 rounded-full border border-line-strong bg-white px-3.5 text-sm hover:border-brand"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={submit} className="sticky bottom-0 flex items-center gap-2.5 border-t border-line bg-white px-4 pt-3 pb-7">
        <label className="flex h-[50px] flex-1 items-center rounded-[14px] bg-canvas px-3.5 focus-within:ring-2 focus-within:ring-brand/30">
          <input
            aria-label="প্রশ্ন লিখুন"
            placeholder="যেকোনো প্রশ্ন লেখো…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
        </label>
        <button type="button" disabled title="শিগগিরই আসছে" aria-label="ভয়েসে প্রশ্ন করুন" className="flex size-[50px] items-center justify-center rounded-[14px] bg-[#EDE9FE] text-[#6D28D9] disabled:cursor-not-allowed">
          <Icon name="mic" size={22} />
        </button>
        <button type="submit" aria-label="পাঠান" className="flex size-[50px] items-center justify-center rounded-[14px] bg-brand text-white hover:bg-brand-strong">
          <Icon name="send" size={20} />
        </button>
      </form>
    </>
  );
}
