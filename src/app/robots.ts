import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

// /cerca stays crawlable so that search engines can read its noindex tag.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/api/" }, sitemap: new URL("/sitemap.xml", siteUrl).href };
}
