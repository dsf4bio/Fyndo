import { formatMoment } from "@/i18n/it";
import type { Pick } from "@/server/engine/types";
import { ProductCard } from "./product-card";

export function ProductList({ picks, checkedAt, leadId = picks[0]?.id }: { picks: Pick[]; checkedAt: string; leadId?: string }) {
  return (
    <>
      <ol className="space-y-4">
        {picks.map((pick, index) => <ProductCard key={pick.id} pick={pick} index={index} lead={pick.id === leadId} />)}
      </ol>
      <PriceNote checkedAt={checkedAt} />
    </>
  );
}

/** Amazon requires this statement next to its prices. */
export function PriceNote({ checkedAt }: { checkedAt: string }) {
  return (
    <p className="mt-6 max-w-3xl text-sm leading-relaxed text-mute">
      Prezzi letti il <time dateTime={checkedAt}>{formatMoment(checkedAt)}</time>. I prezzi e la disponibilità dei
      prodotti sono accurati alla data/ora indicata e sono soggetti a modifica. Qualsiasi informazione di prezzo o
      disponibilità visualizzata su Amazon.it al momento dell&apos;acquisto sarà applicata all&apos;acquisto. Le spese
      di spedizione possono non essere incluse. I link ai prodotti sono link di affiliazione.
    </p>
  );
}
