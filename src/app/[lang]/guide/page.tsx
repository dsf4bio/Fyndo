import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { container } from "@/components/chrome";
import { GuideLinks } from "@/components/guide-links";
import { guidePath, guides } from "@/content/guides";
import { ui } from "@/i18n";
import { href } from "@/i18n/config";
import { readLang } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/guide">): Promise<Metadata> {
  const lang = await readLang(params);
  const { title, description } = ui[lang].guides;
  return { title, description, alternates: { canonical: guidePath(lang) } };
}

export default async function GuidesPage({ params }: PageProps<"/[lang]/guide">) {
  const lang = await readLang(params);
  if (!guides[lang].length) notFound();
  const copy = ui[lang].guides;
  return (
    <div className={`${container} pt-6`}>
      <Breadcrumb steps={[{ name: "FYNDO", path: href(lang, "home") }, { name: copy.title, path: guidePath(lang) }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{copy.title}</h1>
      <p className="mt-3 mb-8 max-w-xl text-lg text-mute">{copy.lead}</p>
      <GuideLinks lang={lang} items={guides[lang]} />
    </div>
  );
}
