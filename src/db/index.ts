import "server-only";
import { connect, type DB } from "./connect";
import * as schema from "./schema";

const g = globalThis as unknown as { __db?: DB };

/**
 * One shared connection per server process (survives dev hot reloads). It is
 * opened on first use, so importing this module during `next build` is free.
 */
export const db: DB = new Proxy({} as DB, {
  get(_target, prop) {
    const real = (g.__db ??= connect());
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
export { schema };
