"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { deleteRow, saveRow, type FormState } from "@/lib/actions/super";
import type { FieldMeta } from "@/lib/super/tables";

const control =
  "box-border min-h-[46px] w-full rounded-xl border border-line-strong bg-white px-3 py-2.5 text-[15px] font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

type Props = {
  table: string;
  id: string | null;
  fields: FieldMeta[];
  values: Record<string, string>;
  schools: { id: string; name: string }[];
  readOnly: boolean;
  isUsers: boolean;
  deleteWarning?: string;
};

export function RowForm({ table, id, fields, values, schools, readOnly, isUsers, deleteWarning }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveRow.bind(null, table, id), {});

  return (
    <div className="flex flex-col gap-5">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        {fields.map((f) => {
          if (f.key === "passwordHash") return null;
          const name = `f.${f.key}`;
          const v = values[f.key] ?? "";
          const locked = readOnly || f.primary || f.key === "createdAt";
          const label = (
            <span>
              {f.name}
              {f.required && !f.hasDefault && !locked && <span className="text-[#B91C1C]"> *</span>}
              <span className="ml-2 text-xs font-normal text-muted">{f.kind}</span>
            </span>
          );
          if (locked) {
            return (
              <div key={f.key} className="flex flex-col gap-1.5 text-sm font-semibold text-body">
                {label}
                <code className="min-h-[46px] break-all rounded-xl bg-canvas px-3 py-3 text-sm font-normal">{v || (id ? "—" : "স্বয়ংক্রিয়")}</code>
              </div>
            );
          }
          let input;
          if (f.kind === "bool") {
            input = <input type="checkbox" name={name} defaultChecked={v === "true" || (!id && f.hasDefault && f.key === "active")} className="size-5 accent-brand" />;
          } else if (f.kind === "enum") {
            input = (
              <select name={name} defaultValue={v} className={control} required={f.required}>
                {!f.required && <option value="">—</option>}
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            );
          } else if (f.key === "schoolId") {
            input = (
              <select name={name} defaultValue={v} className={control}>
                <option value="">— কোনোটি নয় —</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            );
          } else if (f.kind === "json" || f.key === "body") {
            input = <textarea name={name} defaultValue={v} rows={f.kind === "json" ? 6 : 4} className={`${control} font-mono text-sm`} spellCheck={false} />;
          } else {
            const type = f.kind === "int" ? "number" : f.kind === "date" ? "date" : f.kind === "timestamp" ? "datetime-local" : f.key === "brandColor" ? "color" : "text";
            input = <input name={name} type={type} defaultValue={v} className={control} />;
          }
          return (
            <label key={f.key} className={`flex flex-col gap-1.5 text-sm font-semibold text-body ${f.kind === "json" || f.key === "body" ? "md:col-span-2" : ""}`}>
              {label}
              {input}
            </label>
          );
        })}

        {isUsers && !readOnly && (
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-body">
            {id ? "নতুন পাসওয়ার্ড (খালি রাখলে আগেরটাই থাকবে)" : "পাসওয়ার্ড *"}
            <input name="__password" type="password" minLength={8} autoComplete="new-password" required={!id} className={control} />
          </label>
        )}

        {state.error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-[#991B1B] md:col-span-2">
            {state.error}
          </p>
        )}
        {!readOnly && (
          <div className="md:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "সংরক্ষণ হচ্ছে…" : id ? "পরিবর্তন সংরক্ষণ করুন" : "সারি যোগ করুন"}
            </Button>
          </div>
        )}
      </form>

      {id && table !== "audit_log" && (
        <form
          action={deleteRow.bind(null, table, id)}
          onSubmit={(e) => {
            if (!confirm(deleteWarning ? `${deleteWarning}। সত্যিই মুছবেন?` : "এই সারিটি স্থায়ীভাবে মুছবেন?")) e.preventDefault();
          }}
          className="border-t border-divider pt-5"
        >
          <button type="submit" className="min-h-[46px] rounded-xl border border-[#FCA5A5] bg-white px-4 font-semibold text-[#B91C1C] hover:bg-danger-soft">
            সারিটি মুছুন
          </button>
        </form>
      )}
    </div>
  );
}
