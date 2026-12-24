import { siteUrl } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { ui } from "@/i18n";
import { href, langs } from "@/i18n/config";
import { pages } from "@/i18n/pages";

export const dynamic = "force-static";

const link = (title: string, path: string, description: string) => `- [${title}](${new URL(path, siteUrl).href}): ${description}`;

/** Plain summary of the site for AI assistants: https://llmstxt.org */
export function GET() {
  const text = [
    "# FYNDO",
    `> ${ui.it.about.text}`,
    ...langs.flatMap((lang) => [
      `## ${ui[lang].about.title} (${lang})`,
      [
        link("FYNDO", href(lang, "home"), ui[lang].about.text),
        ...(["how", "affiliation"] as const).map((route) => link(pages[lang][route].title, href(lang, route), pages[lang][route].description)),
        ...guides[lang].map(({ slug, title, description }) => link(title, guidePath(lang, slug), description)),
      ].join("\n"),
    ]),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
