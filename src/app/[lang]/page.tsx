import {
  ArrowRight, CircleCheck, Ellipsis, Gamepad2, Headphones, House, SprayCan, Zap, type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { container } from "@/components/chrome";
import { GuideLinks } from "@/components/guide-links";
import { HeroArt } from "@/components/hero-art";
import { JsonLd } from "@/components/json-ld";
import { OfferTile } from "@/components/product-card";
import { PriceNote } from "@/components/product-list";
import { RotatingPhrase } from "@/components/rotating-phrase";
import { SearchBar } from "@/components/search-bar";
import { defaultMarket } from "@/config/markets";
import { siteUrl } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { categories, ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { pageLinks, readLang } from "@/lib/page";
import { findDeals } from "@/server/engine/search";
import { marketplaceConfigured } from "@/server/marketplaces";
import { getSettings } from "@/server/settings";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  return { alternates: pageLinks(await readLang(params), "home") };
}

const shortcuts: { category: (typeof categories)[number] | null; Icon: LucideIcon }[] = [
  { category: "Electronics", Icon: Headphones },
  { category: "HomeAndKitchen", Icon: House },
  { category: "VideoGames", Icon: Gamepad2 },
  { category: "Beauty", Icon: SprayCan },
  { category: null, Icon: Ellipsis },
];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await readLang(params);
  const { hero, categories: names, advantages } = ui[lang];
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            { "@type": "WebSite", name: "FYNDO", url: new URL(href(lang, "home"), siteUrl).href, inLanguage: lang },
            { "@type": "Organization", name: "FYNDO", url: siteUrl.href, logo: new URL("/apple-icon", siteUrl).href },
          ],
        }}
      />
      <div className="-mt-20 bg-linear-to-b from-[#e6eaff] via-[#eaf1ff] to-paper pt-20">
        <div className={`${container} pt-4 sm:pt-10`}>
          <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-x-3 sm:grid-cols-[minmax(0,1fr)_16rem] lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
              <h1 className="text-[1.8rem] leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                {hero.title} <RotatingPhrase phrases={hero.phrases} />
              </h1>
              <p className="mt-3 max-w-md text-mute sm:mt-5 sm:text-xl">
                {hero.subtitle}
              </p>
            </div>
            <HeroArt className="w-full" />
          </div>
          <div className="relative mt-5 sm:-mt-2">
            <SearchBar lang={lang} />
          </div>
          <ul aria-label={hero.examplesLabel} className="strip mt-4 flex gap-2 sm:flex-wrap">
            {hero.examples.map((example) => (
              <li key={example} className="shrink-0">
                <Link
                  href={{ pathname: href(lang, "search"), query: { q: example } }}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-paper px-4 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
                >
                  {example}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`${container} mt-8 space-y-10 sm:mt-12 sm:space-y-14`}>
        <nav aria-label={names.label}>
          <ul className="grid grid-cols-5 gap-2 sm:gap-4">
            {shortcuts.map(({ category, Icon }) => (
              <li key={category}>
                <Link
                  href={{ pathname: href(lang, "deals"), query: category ? { cat: category } : {} }}
                  prefetch={false}
                  className="group block text-center text-xs font-semibold sm:text-base"
                >
                  <span className="card mb-2 flex h-16 items-center justify-center transition-colors group-hover:border-brand group-hover:bg-mist sm:h-24">
                    <Icon aria-hidden className="size-7 text-brand sm:size-10" strokeWidth={2.25} />
                  </span>
                  {names[category ?? "all"]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="rounded-3xl bg-mint p-5 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Zap aria-hidden className="size-6 fill-save text-save" />
            {advantages.title}
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {advantages.items.map((advantage) => (
              <li key={advantage} className="flex gap-2.5">
                <CircleCheck aria-hidden className="size-6 shrink-0 fill-save text-mint" />
                {advantage}
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={null}>
          <Deals lang={lang} />
        </Suspense>

        {guides[lang].length > 0 && (
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">{ui[lang].guides.title}</h2>
              <Link href={guidePath(lang)} className="link inline-flex items-center gap-1 py-2">
                {ui[lang].deals.seeAll} <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <GuideLinks lang={lang} items={guides[lang].slice(0, 4)} />
          </section>
        )}
      </div>
    </>
  );
}

/** Appears only when there are verified offers to show. */
async function Deals({ lang }: { lang: Lang }) {
  // Checked first: without a catalogue the page stays static and is served from the cache.
  if (!marketplaceConfigured(defaultMarket)) return null;
  await connection();
  const copy = ui[lang].deals;
  const settings = await getSettings(defaultMarket);
  const deals = settings && (await findDeals(defaultMarket, settings));
  if (!deals?.picks.length) return null;
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{copy.section}</h2>
        <Link href={href(lang, "deals")} className="link inline-flex items-center gap-1 py-2">
          {copy.seeAll} <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="strip flex snap-x gap-3 max-sm:scroll-px-5 max-sm:pb-4 sm:grid sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {deals.picks.map((pick) => <OfferTile lang={lang} key={pick.id} pick={pick} />)}
      </ul>
      <PriceNote lang={lang} checkedAt={deals.checkedAt} />
    </section>
  );
}
