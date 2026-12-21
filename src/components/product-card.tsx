import { ArrowRight, Trophy, Zap } from "lucide-react";
import { formatPrice, kindLabel, ratingText, reasonText, ui } from "@/i18n";
import type { Lang } from "@/i18n/config";
import type { Pick } from "@/server/engine/types";
import { SaveButton } from "./save-button";

function DiscountBadge({ lang, percent }: { lang: Lang; percent: number }) {
  return (
    <span className="inline-flex h-7 items-center rounded-lg bg-save px-2.5 font-bold text-paper">
      <span className="sr-only">{ui[lang].product.discount(percent)}</span>
      <span aria-hidden>−{percent}%</span>
    </span>
  );
}

function ProductImage({ pick, eager = false }: { pick: Pick; eager?: boolean }) {
  if (!pick.image) return null;
  return (
    // Amazon does not allow its images to be cached or re-encoded, so next/image is not an option.
    <img
      src={pick.image.url}
      width={pick.image.width}
      height={pick.image.height}
      alt=""
      loading={eager ? "eager" : "lazy"}
      className="size-full object-contain"
    />
  );
}

function Labels({ lang, pick, lead }: { lang: Lang; pick: Pick; lead: boolean }) {
  const offer = kindLabel(lang, pick);
  if (!offer && !lead) return null;
  const label = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold";
  return (
    <p className="flex flex-wrap gap-2">
      {lead && <span className={`${label} bg-sky`}><Trophy aria-hidden className="size-4 text-brand" />{ui[lang].product.firstChoice}</span>}
      {offer && <span className={`${label} bg-sun/35`}><Zap aria-hidden className="size-4 shrink-0 fill-sun-deep" />{offer}</span>}
    </p>
  );
}

function Price({ lang, pick, className }: { lang: Lang; pick: Pick; className: string }) {
  return (
    <div>
      {pick.discount !== null && pick.reference && (
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-mute">
          <DiscountBadge lang={lang} percent={pick.discount} />
          <span>
            <span className="sr-only">{ui[lang].basis[pick.reference.basis]} </span>
            <s className="text-base">{formatPrice(lang, pick.reference.amount, pick.currency)}</s>
          </span>
        </p>
      )}
      <p className={`mt-1 font-extrabold tracking-tight text-price ${className}`}>{formatPrice(lang, pick.price, pick.currency)}</p>
      {pick.promotion?.primeOnly && <p className="text-sm font-medium">{ui[lang].product.prime}</p>}
    </div>
  );
}

/** Small card for the row of offers on the homepage. */
export function OfferTile({ lang, pick }: { lang: Lang; pick: Pick }) {
  return (
    <li className="relative w-48 shrink-0 snap-start sm:w-auto">
      <a href={pick.url} target="_blank" rel="sponsored nofollow noopener" className="card flex h-full flex-col p-4 transition-colors hover:border-brand">
        <span className="mb-3 block aspect-square"><ProductImage pick={pick} /></span>
        <span className="mb-3 line-clamp-2 font-semibold leading-snug">{pick.title}</span>
        <span className="mt-auto"><Price lang={lang} pick={pick} className="text-xl" /></span>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand">
          {ui[lang].product.cta} <ArrowRight aria-hidden className="size-4" />
        </span>
      </a>
      <SaveButton lang={lang} id={pick.id} title={pick.title} className="absolute! top-2 right-2" />
    </li>
  );
}

export function ProductCard({ lang, pick, index, lead }: { lang: Lang; pick: Pick; index: number; lead: boolean }) {
  const { product, basisText } = ui[lang];
  const [mainReason, ...otherReasons] = pick.reasons;
  return (
    <li style={{ "--i": index } as React.CSSProperties} className="arrive card p-4 sm:p-5">
      <article className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 sm:grid-cols-[10rem_1fr] sm:gap-x-6 md:grid-cols-[10rem_1fr_12.5rem] md:grid-rows-[auto_1fr]">
        <div className="aspect-square md:row-span-2"><ProductImage pick={pick} eager={lead} /></div>

        <div className="min-w-0 space-y-2">
          <Labels lang={lang} pick={pick} lead={lead} />
          <h3 className="font-semibold leading-snug break-words sm:text-lg">{pick.title}</h3>
          {mainReason && <p className="text-[0.9375rem] text-mute">{reasonText(lang, mainReason)}</p>}
          {pick.rating !== null && pick.reviewCount !== null && (
            <p className="text-sm"><span aria-hidden className="text-sun-deep">★ </span>{ratingText(lang, pick.rating, pick.reviewCount)}</p>
          )}
        </div>

        <div className="col-start-2 space-y-3 md:col-start-3 md:row-span-2 md:row-start-1">
          <div className="flex items-start justify-between gap-2">
            <Price lang={lang} pick={pick} className="text-3xl" />
            <SaveButton lang={lang} id={pick.id} title={pick.title} />
          </div>
          <a
            href={pick.url}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="button button-amazon w-full px-3"
            aria-label={`${product.cta}: ${pick.title}`}
          >
            {product.cta} <ArrowRight aria-hidden className="size-5" />
          </a>
        </div>

        <details className="group col-span-2 text-[0.9375rem] leading-relaxed md:col-span-1 md:col-start-2 md:row-start-2">
          <summary className="link inline-block cursor-pointer py-1 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{product.show}</span>
            <span className="hidden group-open:inline">{product.hide}</span>
          </summary>
          <div className="mt-2 space-y-3">
            {otherReasons.map((reason) => <p key={reason.code}>{reasonText(lang, reason)}</p>)}
            {pick.kind === "unusual_price" && <p>{product.unusualText}</p>}
            {pick.discount !== null && pick.reference && <p>{basisText[pick.reference.basis]}</p>}
            {pick.features.length > 0 && (
              <ul className="list-disc space-y-1.5 pl-5 marker:text-brand">
                {pick.features.slice(0, 5).map((feature, position) => <li key={position}>{feature}</li>)}
              </ul>
            )}
            {pick.seller && <p className="text-mute">{product.soldBy(pick.seller)}</p>}
          </div>
        </details>
      </article>
    </li>
  );
}
