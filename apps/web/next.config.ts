import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@gekko/core", "@gekko/tokens"],
  cacheComponents: true,
  partialPrefetching: true,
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
