import {
  ArrowRight, CircleCheck, Ellipsis, Gamepad2, Headphones, House, SprayCan, Zap, type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { container } from "@/components/chrome";
import { HeroArt } from "@/components/hero-art";
import { OfferTile } from "@/components/product-card";
import { PriceNote } from "@/components/product-list";
import { SearchBar } from "@/components/search-bar";
import { defaultMarket } from "@/config/markets";
import { siteUrl } from "@/config/site";
import { findDeals } from "@/server/engine/search";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const examples = [
  "Portatile per programmare, almeno 16 GB di RAM",
  "Robot lavapavimenti, massimo 400 euro",
  "Cuffie Bluetooth con cancellazione del rumore",
];

const shortcuts: { label: string; category: string | null; Icon: LucideIcon }[] = [
  { label: "Elettronica", category: "Electronics", Icon: Headphones },
  { label: "Casa e cucina", category: "HomeAndKitchen", Icon: House },
  { label: "Gaming", category: "VideoGames", Icon: Gamepad2 },
  { label: "Bellezza", category: "Beauty", Icon: SprayCan },
  { label: "Tutte", category: null, Icon: Ellipsis },
];

const advantages = [
  "Prezzi sempre aggiornati da Amazon",
  "Solo sconti verificati",
  "Risultati selezionati per te",
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FYNDO",
  url: siteUrl.href,
  inLanguage: "it",
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="-mt-20 bg-linear-to-b from-[#e6eaff] via-[#eaf1ff] to-paper pt-20">
        <div className={`${container} pt-4 sm:pt-10`}>
          <div className="grid grid-cols-[1fr_7.5rem] items-center gap-x-3 sm:grid-cols-[1fr_16rem] lg:grid-cols-[1fr_20rem]">
            <div>
              <h1 className="text-[2rem] leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Find what you want. <span className="text-brand">Pay less.</span>
              </h1>
              <p className="mt-3 max-w-md text-mute sm:mt-5 sm:text-xl">
                Descrivi quello che cerchi. Noi troviamo le occasioni migliori.
              </p>
            </div>
            <HeroArt className="w-full" />
          </div>
          <div className="relative mt-5 sm:-mt-2">
            <SearchBar />
          </div>
          <ul aria-label="Esempi di ricerca" className="strip mt-4 flex gap-2 sm:flex-wrap">
            {examples.map((example) => (
              <li key={example} className="shrink-0">
                <Link
                  href={{ pathname: "/cerca", query: { q: example } }}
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
        <nav aria-label="Offerte per categoria">
          <ul className="grid grid-cols-5 gap-2 sm:gap-4">
            {shortcuts.map(({ label, category, Icon }) => (
              <li key={label}>
                <Link
                  href={category ? { pathname: "/offerte", query: { categoria: category } } : "/offerte"}
                  prefetch={false}
                  className="group block text-center text-xs font-semibold sm:text-base"
                >
                  <span className="card mb-2 flex h-16 items-center justify-center transition-colors group-hover:border-brand group-hover:bg-mist sm:h-24">
                    <Icon aria-hidden className="size-7 text-brand sm:size-10" strokeWidth={2.25} />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="rounded-3xl bg-mint p-5 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Zap aria-hidden className="size-6 fill-save text-save" />
            I nostri vantaggi
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {advantages.map((advantage) => (
              <li key={advantage} className="flex gap-2.5">
                <CircleCheck aria-hidden className="size-6 shrink-0 fill-save text-mint" />
                {advantage}
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={null}>
          <Deals />
        </Suspense>
      </div>
    </>
  );
}

/** Appears only when there are verified offers to show. */
async function Deals() {
  await connection();
  const settings = await getSettings(defaultMarket);
  const deals = settings && (await findDeals(defaultMarket, settings));
  if (!deals?.picks.length) return null;
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Offerte del momento</h2>
        <Link href="/offerte" className="link inline-flex items-center gap-1 py-2">
          Vedi tutte <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <ul className="strip flex snap-x gap-3 max-sm:scroll-px-5 max-sm:pb-4 sm:grid sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {deals.picks.map((pick) => <OfferTile key={pick.id} pick={pick} />)}
      </ul>
      <PriceNote checkedAt={deals.checkedAt} />
    </section>
  );
}
