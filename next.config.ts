import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Dev only: the on-disk Turbopack cache was serving stale globals.css after edits.
    // Production builds keep their cache (turbopackFileSystemCacheForBuild).
    turbopackFileSystemCacheForDev: false,
  },
  partialPrefetching: true,
  // The 3D city used to live at /city; keep old links working.
  async redirects() {
    return [{ source: "/city", destination: "/", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
