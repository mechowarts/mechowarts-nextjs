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
  experimental: { staleTimes: { dynamic: 60, static: 60 } },
  async redirects() {
    return [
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
