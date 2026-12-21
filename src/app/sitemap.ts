import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { guides } from "@/content/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/offerte", "/come-funziona", "/affiliazione", "/privacy", "/cookie", "/termini"];
  return [
    ...pages.map((path) => ({ url: new URL(path, siteUrl).href })),
    ...guides.map(({ slug, updated }) => ({ url: new URL(`/guide/${slug}`, siteUrl).href, lastModified: updated })),
  ];
}
