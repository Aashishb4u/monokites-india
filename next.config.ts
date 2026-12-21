import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native/worker packages must load from node_modules, not be bundled.
  serverExternalPackages: ["tesseract.js", "sharp"],
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
