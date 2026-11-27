import type { NextConfig } from "next";

// Server mode: public pages are prerendered, /api/* and /admin run on the server (MySQL).
const nextConfig: NextConfig = {
  trailingSlash: true,
  serverExternalPackages: ["mysql2"],
  devIndicators: false,
  images: { unoptimized: true },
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
