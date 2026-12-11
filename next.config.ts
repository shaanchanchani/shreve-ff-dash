import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Next 16.3 enables Turbopack build FS cache by default; disable it so
  // @tailwindcss/postcss never reuses stale globals.css tokens across Vercel deploys.
  experimental: {
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
