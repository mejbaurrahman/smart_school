import "server-only";
import { cache } from "react";
import { db, schema } from "@/db";
import { CONTENT_DEFAULTS, type ContentKey } from "./content-defaults";

const all = cache(async () => {
  const rows = await db.select().from(schema.siteContent);
  return new Map(rows.map((r) => [r.key, r.value]));
});

/** Returns a lookup for website text: the saved value, else the default. */
export async function getContent(): Promise<(key: ContentKey) => string> {
  const saved = await all();
  return (key) => saved.get(key) ?? CONTENT_DEFAULTS[key].value;
}

/** Split a long text into paragraphs on blank lines. */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
