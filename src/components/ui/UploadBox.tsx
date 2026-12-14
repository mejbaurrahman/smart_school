import { Icon } from "./Icon";

/** Dashed drop zone with a file input behind it. */
export function UploadBox({ title, hint, accept }: { title: string; hint: string; accept?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-dashed border-dropzone p-[22px] hover:border-brand focus-within:border-brand">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E0E7FF] text-brand-strong">
        <Icon name="upload" size={22} />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-[13px] text-muted">{hint}</span>
      </span>
      <input type="file" accept={accept} className="sr-only" />
    </label>
  );
}
