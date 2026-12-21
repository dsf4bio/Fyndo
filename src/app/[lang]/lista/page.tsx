import type { Metadata } from "next";
import { container } from "@/components/chrome";
import { SavedList } from "@/components/saved-list";
import { ui } from "@/i18n";
import { readLang } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/lista">): Promise<Metadata> {
  // Different for every visitor and empty for search engines.
  return { title: ui[await readLang(params)].list.title, robots: { index: false } };
}

export default async function ListPage({ params }: PageProps<"/[lang]/lista">) {
  const lang = await readLang(params);
  const { list } = ui[lang];
  return (
    <div className={`${container} pt-10`}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{list.title}</h1>
      <p className="mt-3 mb-6 max-w-xl text-lg text-mute">{list.lead}</p>
      <SavedList lang={lang} />
    </div>
  );
}
