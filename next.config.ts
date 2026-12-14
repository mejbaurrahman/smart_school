import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Embedded Postgres loads its WebAssembly from disk; keep it out of the bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
