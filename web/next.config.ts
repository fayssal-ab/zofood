import type { NextConfig } from "next";

// Static export: the whole app is plain HTML/CSS/JS served by Netlify.
// When a backend (MySQL) is added later, remove `output: "export"`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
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
