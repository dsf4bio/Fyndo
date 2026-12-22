import type { Metadata } from "next";
import { container } from "@/components/chrome";
import { Filters } from "@/components/filters";
import { Results } from "@/components/results";
import { SearchBar } from "@/components/search-bar";
import { defaultMarket, markets } from "@/config/markets";
import { ui } from "@/i18n";
import { readLang } from "@/lib/page";
import { MAX_QUERY_LENGTH, type SearchFilters } from "@/lib/search-events";

export async function generateMetadata({ params }: PageProps<"/[lang]/cerca">): Promise<Metadata> {
  return { title: ui[await readLang(params)].results.title, robots: { index: false } };
}

const readPrice = (value: unknown) => {
  const amount = typeof value === "string" ? Number(value) : 0;
  return Number.isFinite(amount) && amount > 0 ? amount : null;
};

export default async function SearchPage({ params, searchParams }: PageProps<"/[lang]/cerca">) {
  const lang = await readLang(params);
  const { results } = ui[lang];
  const { q, direct, min, max, cat } = await searchParams;
  const query = (typeof q === "string" ? q : "").trim().slice(0, MAX_QUERY_LENGTH);
  const skipClarification = direct === "1";
  const filters: SearchFilters = {
    minPrice: readPrice(min),
    maxPrice: readPrice(max),
    searchIndex: markets[defaultMarket].amazon.searchIndexes.find((index) => index === cat) ?? null,
  };
  const key = JSON.stringify([query, skipClarification, filters]);
  return (
    <div className={`${container} pt-2`}>
      <h1 className={query ? "sr-only" : "mb-5 text-3xl font-extrabold tracking-tight"}>
        {query ? results.titleFor(query) : results.prompt}
      </h1>
      <SearchBar key={query} lang={lang} defaultValue={query} autoFocus={!query} />
      {query.length >= 2 && (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[14.5rem_1fr]">
          <Filters key={`filters:${key}`} lang={lang} query={query} filters={filters} />
          <Results key={key} lang={lang} query={query} skipClarification={skipClarification} filters={filters} />
        </div>
      )}
    </div>
  );
}
