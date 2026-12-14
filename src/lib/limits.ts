import "server-only";

/** Small in-memory limiter for public forms: at most `max` hits per key in `windowMs`. */
const hits = new Map<string, number[]>();

export function tooMany(key: string, max = 10, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return list.length > max;
}
