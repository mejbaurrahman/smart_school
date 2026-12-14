import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function SuccessState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 p-6 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success">
        <Icon name="check" size={40} strokeWidth={2.4} />
      </div>
      <h2 className="text-[28px]">{title}</h2>
      {children}
    </div>
  );
}
