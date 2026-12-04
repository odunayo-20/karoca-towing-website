import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Keeps private areas out of search without naming them in the public robots.txt.
  // "/business" itself is the public landing page, so only what lies below it is covered.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      "/admin/:path*",
      "/dispatch/:path*",
      "/account/:path*",
      "/business/:path+",
      "/sign-in",
      "/api/:path*",
    ].map((source) => ({ source, headers: noindex }));
  },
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
