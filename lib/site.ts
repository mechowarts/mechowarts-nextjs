import type { Metadata } from "next";

export const siteUrl = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:3000"),
);

/** What search engines and shared links show for a page anyone can open. */
export const publicPage = (
  title: string,
  description: string,
  url?: string,
): Metadata => {
  const images = [
    {
      url: "/share.png",
      width: 1200,
      height: 630,
      alt: "Mechowarts · RUET Mechatronics",
    },
  ];
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: "website",
      url,
      siteName: "Mechowarts",
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
};
