import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  images: {
    // There is no image server. The portrait is pre-sized by
    // scripts/generate-portrait.mjs, and the loader picks the file by width.
    loader: "custom",
    loaderFile: "./src/shared/portrait-loader.ts",
    deviceSizes: [640, 750, 828, 1080],
    imageSizes: [384],
  },
};

export default nextConfig;
