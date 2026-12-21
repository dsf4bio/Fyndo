import { formatMoment, ui } from "@/i18n";
import type { Lang } from "@/i18n/config";
import type { Pick } from "@/server/engine/types";
import { ProductCard } from "./product-card";

export function ProductList({ lang, picks, checkedAt, leadId = picks[0]?.id }: { lang: Lang; picks: Pick[]; checkedAt: string; leadId?: string }) {
  return (
    <>
      <ol className="space-y-4">
        {picks.map((pick, index) => <ProductCard key={pick.id} lang={lang} pick={pick} index={index} lead={pick.id === leadId} />)}
      </ol>
      <PriceNote lang={lang} checkedAt={checkedAt} />
    </>
  );
}

/** Amazon requires this statement next to its prices. */
export function PriceNote({ lang, checkedAt }: { lang: Lang; checkedAt: string }) {
  const { priceNote } = ui[lang];
  return (
    <p className="mt-6 max-w-3xl text-sm leading-relaxed text-mute">
      {priceNote.readAt} <time dateTime={checkedAt}>{formatMoment(lang, checkedAt)}</time>. {priceNote.text}
    </p>
  );
}
