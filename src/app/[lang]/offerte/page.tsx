import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense } from "react";
import { container } from "@/components/chrome";
import { ProductList } from "@/components/product-list";
import { defaultMarket } from "@/config/markets";
import { categories, ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { pageLinks, readLang } from "@/lib/page";
import { findDeals } from "@/server/engine/search";
import { getSettings } from "@/server/settings";

const readCategory = async (searchParams: PageProps<"/[lang]/offerte">["searchParams"]) => {
  const { cat } = await searchParams;
  return categories.find((category) => category === cat) ?? null;
};

/** Shared by the page and its metadata. */
const loadDeals = cache(async (category: string | null) => {
  const settings = await getSettings(defaultMarket);
  return settings && findDeals(defaultMarket, settings, category);
});

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/offerte">): Promise<Metadata> {
  const lang = await readLang(params);
  const { title, description } = ui[lang].deals;
  return {
    title,
    description,
    alternates: pageLinks(lang, "deals"),
    // An empty page must not enter the search engines.
    ...(!(await loadDeals(await readCategory(searchParams)))?.picks.length && { robots: { index: false } }),
  };
}

export default async function DealsPage({ params, searchParams }: PageProps<"/[lang]/offerte">) {
  const lang = await readLang(params);
  const { deals, categories: names } = ui[lang];
  const active = await readCategory(searchParams);
  return (
    <div className={`${container} pt-10`}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{deals.title}</h1>
      <p className="mt-3 mb-6 max-w-xl text-lg text-mute">{deals.lead}</p>
      <nav aria-label={names.label} className="strip mb-6 flex gap-2 sm:flex-wrap">
        {[null, ...categories].map((category) => (
          <Link
            key={category}
            href={{ pathname: href(lang, "deals"), query: category ? { cat: category } : {} }}
            prefetch={false}
            aria-current={category === active ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 font-semibold hover:border-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-paper"
          >
            {names[category ?? "all"]}
          </Link>
        ))}
      </nav>
      <Suspense key={active} fallback={<p>{deals.loading}</p>}>
        <Deals lang={lang} category={active} />
      </Suspense>
    </div>
  );
}

async function Deals({ lang, category }: { lang: Lang; category: string | null }) {
  const copy = ui[lang].deals;
  const deals = await loadDeals(category);
  if (deals?.picks.length) return <ProductList lang={lang} {...deals} />;
  return (
    <div className="max-w-xl space-y-4 leading-relaxed">
      <h2 className="text-2xl font-bold tracking-tight">{deals ? copy.emptyTitle : copy.offTitle}</h2>
      <p>{deals ? copy.emptyText : copy.offText}</p>
      <Link href={href(lang, "home")} className="button">{copy.search}</Link>
    </div>
  );
}
