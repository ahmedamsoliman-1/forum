import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // The App Router ignores dot-prefixed folders, so the well-known handlers
  // live under /api and are rewritten to the exact paths iOS/Android require.
  async rewrites() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        destination: "/api/well-known/apple-app-site-association",
      },
      {
        source: "/.well-known/assetlinks.json",
        destination: "/api/well-known/assetlinks.json",
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: "aamsdn",
  project: "forum",

  // Build-time auth token for source-map upload (set in Vercel, never committed)
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Upload a wider set of client files for readable production stack traces
  widenClientFileUpload: true,

  // Only print upload logs in CI
  silent: !process.env.CI,
});
