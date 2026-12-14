import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Firebase Hosting serves static files. The back office fetches all live
  // data from Firestore in the browser, so every route can be pre-rendered.
  output: "export",
  trailingSlash: true,
  transpilePackages: ["@nanascrumbs/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
    ],
  },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    cpus: 1,
    staticGenerationMaxConcurrency: 1,
    workerThreads: false,
    webpackMemoryOptimizations: true,
  },
};

export default nextConfig;
