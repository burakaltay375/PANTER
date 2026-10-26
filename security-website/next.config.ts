import type { NextConfig } from "next";

const apiUrl =
  process.env.NEXT_PUBLIC_PANTER_API_URL || process.env.NEXT_PUBLIC_API_URL;
const isProductionBuild = process.env.NODE_ENV === "production";
const exportStaticSite = process.env.NEXT_OUTPUT_MODE === "export";

if (isProductionBuild && !apiUrl) {
  throw new Error("NEXT_PUBLIC_PANTER_API_URL is required for production builds");
}

if (isProductionBuild && apiUrl) {
  const parsedApiUrl = new URL(apiUrl);
  if (
    parsedApiUrl.protocol !== "https:" ||
    ["localhost", "127.0.0.1", "::1"].includes(parsedApiUrl.hostname)
  ) {
    throw new Error("Production API URL must use HTTPS and must not point to localhost");
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: exportStaticSite ? "export" : "standalone",
  experimental: {
    workerThreads: true,
    cpus: 1,
    // Windows Pages builds use in-process Webpack and threaded type checking.
    ...(exportStaticSite && process.platform === "win32"
      ? { webpackBuildWorker: false, useTypeScriptCli: false }
      : {}),
  },
  ...(exportStaticSite ? { images: { unoptimized: true } } : {}),
};

export default nextConfig;
