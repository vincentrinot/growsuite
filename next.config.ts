import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: path.resolve("."),
  experimental: { cpus: 2 },
  images: { unoptimized: true },
};
export default nextConfig;
