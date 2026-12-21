import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLang, translations, type Lang, type Route } from "@/i18n/config";

export async function readLang(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}

/** Canonical address and links to the other languages. */
export const pageLinks = (lang: Lang, route: Route): Metadata["alternates"] => ({
  canonical: href(lang, route),
  languages: translations(route),
});
