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
      // Hardening for every page. No Content-Security-Policy on purpose: it would
      // need careful tuning for the map tiles, Sentry and Next.js's own scripts.
      {
        source: "/:path*",
        headers: [
          // Nobody can show our pages inside a frame (clickjacking on the staff screens).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Browsers ignore this on plain http (local development) and obey it on https.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // "Share my location" needs geolocation for our own pages; nothing else is used.
          {
            key: "Permissions-Policy",
            value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
          },
        ],
      },
      ...[
        "/admin/:path*",
        "/dispatch/:path*",
        "/account/:path*",
        "/business/:path+",
        "/sign-in",
        "/api/:path*",
      ].map((source) => ({ source, headers: noindex })),
    ];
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
