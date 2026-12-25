import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl.href, priority: 1 },
    { url: new URL("/cover", siteUrl).href, priority: 0.8 },
  ];
}
