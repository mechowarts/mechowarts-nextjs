import type { MetadataRoute } from "next";
import { guestMode } from "@/lib/guest-rules";
import { siteUrl } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  // The guest copy would only compete with the real site in search.
  if (guestMode()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api/", "/sso-callback"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
