import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.ruet.ac.bd",
        pathname: "/public/storage/profile/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  // Short, browser-local reuse for repeat navigations. Mutations refresh the router.
  experimental: {
    staleTimes: { dynamic: 60, static: 60 },
    // An import of questions can be large. Vercel stops at 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async redirects() {
    return [
      {
        source: "/dashboard/family",
        destination: "/dashboard/family/students",
        permanent: false,
      },
      {
        source: "/dashboard/schedule",
        destination: "/dashboard/schedule/class-routine",
        permanent: false,
      },
      ...(["teachers", "roll-access", "series"] as const).map((tab) => ({
        source: "/dashboard/admin",
        has: [{ type: "query" as const, key: "tab", value: tab }],
        destination:
          "/dashboard/admin/" + (tab === "teachers" ? tab : "roll-access"),
        permanent: false,
      })),
      {
        source: "/dashboard/admin/series",
        destination: "/dashboard/admin/roll-access",
        permanent: false,
      },
      {
        source: "/dashboard/admin",
        destination: "/dashboard/admin/semesters",
        permanent: false,
      },
      {
        source: "/dashboard/curriculum",
        destination: "/dashboard/theories",
        permanent: false,
      },
      {
        source: "/dashboard/courses",
        destination: "/dashboard/theories",
        permanent: false,
      },
      {
        source: "/auth/:path*",
        destination: "/sign-in/:path*",
        permanent: false,
      },
      {
        source: "/sign-up/:path*",
        destination: "/sign-in/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
