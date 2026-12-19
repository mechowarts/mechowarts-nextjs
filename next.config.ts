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
  // Short, browser-local reuse for repeat navigations. Mutations refresh the router.
  experimental: { staleTimes: { dynamic: 60, static: 60 } },
  async redirects() {
    return [
      {
        source: "/dashboard/admin/semesters",
        destination: "/dashboard/admin?tab=semesters",
        permanent: false,
      },
      {
        source: "/dashboard/admin/roll-access",
        destination: "/dashboard/admin?tab=roll-access",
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
