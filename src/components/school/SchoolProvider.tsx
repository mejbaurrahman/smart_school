"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicSchool } from "@/lib/school-types";

const Ctx = createContext<PublicSchool | null>(null);

export function SchoolProvider({ school, children }: { school: PublicSchool; children: ReactNode }) {
  return <Ctx.Provider value={school}>{children}</Ctx.Provider>;
}

/** The current school's public details (name, contact, brand colour…). */
export function useSchool(): PublicSchool {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSchool must be used inside <SchoolProvider>");
  return s;
}
