import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@gekko/core", "@gekko/tokens"],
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
