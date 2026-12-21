import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { container } from "@/components/chrome";
import { ProductList } from "@/components/product-list";
import { defaultMarket } from "@/config/markets";
import { categories } from "@/i18n/it";
import { findDeals } from "@/server/engine/search";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Offerte verificate",
  description: "Le occasioni più interessanti disponibili adesso, con sconti verificati.",
  alternates: { canonical: "/offerte" },
};

export default async function DealsPage({ searchParams }: PageProps<"/offerte">) {
  const { categoria } = await searchParams;
  const active = categories.find(({ searchIndex }) => searchIndex === categoria)?.searchIndex ?? null;
  return (
    <div className={`${container} pt-10`}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Offerte verificate</h1>
      <p className="mt-3 mb-6 max-w-xl text-lg text-mute">
        Le occasioni più interessanti disponibili adesso.
      </p>
      <nav aria-label="Categorie" className="strip mb-6 flex gap-2 sm:flex-wrap">
        {[{ searchIndex: null, label: "Tutte" }, ...categories].map(({ searchIndex, label }) => (
          <Link
            key={label}
            href={searchIndex ? { pathname: "/offerte", query: { categoria: searchIndex } } : "/offerte"}
            prefetch={false}
            aria-current={searchIndex === active ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 font-semibold hover:border-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-paper"
          >
            {label}
          </Link>
        ))}
      </nav>
      <Suspense key={active} fallback={<p>Leggiamo i prezzi aggiornati dal catalogo Amazon.</p>}>
        <Deals category={active} />
      </Suspense>
    </div>
  );
}

async function Deals({ category }: { category: string | null }) {
  await connection();
  const settings = await getSettings(defaultMarket);
  const deals = settings && (await findDeals(defaultMarket, settings, category));
  if (deals?.picks.length) return <ProductList {...deals} />;
  return (
    <div className="max-w-xl space-y-4 leading-relaxed">
      <h2 className="text-2xl font-bold tracking-tight">
        {deals ? "Nessuna offerta in questo momento" : "Le offerte non sono disponibili"}
      </h2>
      <p>
        {deals
          ? "Non ci sono occasioni che valga la pena consigliarti. Torna più tardi o cerca un prodotto."
          : "Non riusciamo a leggere prezzi aggiornati, quindi non mostriamo nulla."}
      </p>
      <Link href="/" className="button">Cerca un prodotto</Link>
    </div>
  );
}
