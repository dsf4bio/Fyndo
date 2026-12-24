"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, formatTime, ui } from "@/i18n";
import { defaultMarket, markets } from "@/config/markets";
import { href, type Lang } from "@/i18n/config";
import type { SearchErrorCode, SearchEvent, SearchFilters } from "@/lib/search-events";
import type { Pick } from "@/server/engine/types";
import { ProductList } from "./product-list";

interface Progress {
  stage: "understand" | "search" | "select";
  category: string;
  found: number | null;
}
type Outcome = Extract<SearchEvent, { type: "clarify" | "done" | "handoff" | "error" }>;

const start: Progress = { stage: "understand", category: "", found: null };

type Order = "recommended" | "discount" | "price";

function sortPicks(picks: Pick[], order: Order): Pick[] {
  if (order === "recommended") return picks;
  return picks.toSorted((a, b) => (order === "price" ? a.price - b.price : (b.discount ?? 0) - (a.discount ?? 0)));
}

async function readEvents(response: Response, onEvent: (event: SearchEvent) => void) {
  if (!response.body) return;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read();
    const lines = (rest + (value ?? "")).split("\n");
    rest = done ? "" : (lines.pop() ?? "");
    for (const line of lines) if (line) onEvent(JSON.parse(line) as SearchEvent);
    if (done) return;
  }
}

/** Runs one search. The page gives it a new key for every request, so state never leaks between searches. */
export function Results({ lang, query, skipClarification, filters }: { lang: Lang; query: string; skipClarification: boolean; filters: SearchFilters }) {
  const copy = ui[lang].results;
  const { minPrice, maxPrice, searchIndex } = filters;
  const [order, setOrder] = useState<Order>("recommended");
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(start);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    let settled = false;
    const finish = (result: Outcome) => {
      if (abort.signal.aborted) return;
      settled = true;
      setOutcome(result);
    };
    (async () => {
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ query, lang, skipClarification, filters: { minPrice, maxPrice, searchIndex } }),
          signal: abort.signal,
        });
        await readEvents(response, (event) => {
          if (event.type !== "stage") return finish(event);
          if (abort.signal.aborted) return;
          setProgress((current) => ({
            stage: event.stage,
            category: event.stage === "search" ? event.category : current.category,
            found: event.stage === "select" ? event.found : current.found,
          }));
        });
      } catch {
        // The connection dropped: handled below like an answer that ended early.
      }
      if (!settled) finish({ type: "error", code: "unavailable" });
    })();
    return () => abort.abort();
  }, [query, lang, skipClarification, minPrice, maxPrice, searchIndex, attempt]);

  const retry = () => {
    setProgress(start);
    setOutcome(null);
    setAttempt((count) => count + 1);
  };

  return (
    <section aria-live="polite" aria-busy={!outcome}>
      {!outcome && <Steps lang={lang} {...progress} />}
      {outcome?.type === "clarify" && <Clarify lang={lang} query={query} {...outcome} />}
      {outcome?.type === "handoff" && <Handoff lang={lang} {...outcome} />}
      {outcome?.type === "error" && <Failure lang={lang} code={outcome.code} retry={retry} />}
      {outcome?.type === "done" &&
        (outcome.picks.length ? (
          <>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div className="max-w-lg">
                <p className="flex items-center gap-2.5 text-sm font-semibold text-save">
                  <span aria-hidden className="live size-2.5 rounded-full bg-save" />
                  <span>{copy.live} <time dateTime={outcome.checkedAt}>{formatTime(lang, outcome.checkedAt)}</time></span>
                </p>
                <h2 className="mt-2 text-xl leading-snug font-bold tracking-tight text-balance sm:text-2xl">
                  {copy.heading(progress.category, outcome.picks.length)}
                </h2>
              </div>
              <label>
                <span className="sr-only">{copy.sort}</span>
                <select
                  value={order}
                  onChange={(event) => setOrder(event.target.value as Order)}
                  className="min-h-11 rounded-xl border border-brand/40 bg-sky px-3 font-semibold"
                >
                  <option value="recommended">{copy.recommended}</option>
                  <option value="discount">{copy.discount}</option>
                  <option value="price">{copy.cheapest}</option>
                </select>
              </label>
            </div>
            <ProductList lang={lang} picks={sortPicks(outcome.picks, order)} leadId={outcome.picks[0]!.id} checkedAt={outcome.checkedAt} />
          </>
        ) : (
          <Nothing lang={lang} />
        ))}
    </section>
  );
}

function Steps({ lang, stage, found }: Progress & { lang: Lang }) {
  const copy = ui[lang].results;
  const steps = [
    { id: "understand", label: copy.stepRead },
    { id: "search", label: copy.stepSearch },
    { id: "select", label: copy.stepCompare(found) },
  ];
  const current = steps.findIndex((step) => step.id === stage);
  return (
    <ol className="space-y-4 text-lg">
      {steps.map((step, index) => (
        <li key={step.id} className={`flex items-center gap-4 ${index > current ? "text-mute" : "font-medium"}`}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0">
            <circle cx="10" cy="10" r="8.5" strokeWidth="2.5" className={`fill-none ${index > current ? "stroke-line" : "stroke-brand"}`} />
            {index <= current && (
              <circle cx="10" cy="10" r="4.5" className={`fill-brand ${index === current ? "working" : ""}`} />
            )}
          </svg>
          {step.label}
          {index < current && <span className="sr-only">: {copy.stepDone}</span>}
        </li>
      ))}
    </ol>
  );
}

function Clarify({ lang, query, question, options }: { lang: Lang; query: string; question: string; options: string[] }) {
  const link = (text: string, skip = false) => ({ pathname: href(lang, "search"), query: { q: text, ...(skip && { direct: "1" }) } });
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">{question}</h2>
      <ul className="mt-6 flex flex-wrap gap-3">
        {options.map((option) => (
          <li key={option}>
            <Link
              href={link(`${query}, ${option}`)}
              className="inline-flex min-h-12 items-center rounded-xl border border-brand px-5 font-semibold text-brand transition-colors hover:bg-sky"
            >
              {option}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={link(query, true)} className="link mt-6 inline-block py-2">{ui[lang].results.searchAnyway}</Link>
    </div>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-2xl space-y-4 leading-relaxed">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </div>
  );
}

/** Amazon allows links to its result pages only next to original content about them: keep the list. */
function Handoff({ lang, url, category, minPrice, maxPrice, wishes }: Extract<SearchEvent, { type: "handoff" }> & { lang: Lang }) {
  const copy = ui[lang].handoff;
  const price = (amount: number) => formatPrice(lang, amount, markets[defaultMarket].currency, 0);
  const checks = [
    ...wishes,
    ...(minPrice ? [copy.from(price(minPrice))] : []),
    ...(maxPrice ? [copy.upTo(price(maxPrice))] : []),
    copy.total,
    copy.reviews,
  ];
  return (
    <Message title={copy.title}>
      <p className="text-lg">{copy.text(category)}</p>
      <div className="rounded-2xl bg-sky p-5">
        <h3 className="font-bold">{copy.checks}</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-brand">
          {checks.map((check) => <li key={check}>{check}</li>)}
        </ul>
      </div>
      <a href={url} target="_blank" rel="sponsored nofollow noopener" className="button button-amazon w-full sm:w-auto">
        {copy.cta} <ArrowRight aria-hidden className="size-5" />
      </a>
      <p className="text-sm text-mute">{ui[lang].footer.associate}</p>
    </Message>
  );
}

const canRetry: SearchErrorCode[] = ["busy", "unavailable", "too_many"];

export function Failure({ lang, code, retry }: { lang: Lang; code: SearchErrorCode; retry: () => void }) {
  const message = ui[lang].errors[code];
  return (
    <Message title={message.title}>
      <p>{message.text}</p>
      {canRetry.includes(code) && <button onClick={retry} className="button">{ui[lang].results.retry}</button>}
    </Message>
  );
}

function Nothing({ lang }: { lang: Lang }) {
  const { nothingTitle, nothingText } = ui[lang].results;
  return (
    <Message title={nothingTitle}>
      <p>{nothingText}</p>
    </Message>
  );
}
