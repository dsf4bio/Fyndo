"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { errorText, understoodText } from "@/i18n/it";
import type { SearchErrorCode, SearchEvent, SearchFilters, Understood } from "@/lib/search-events";
import type { Pick } from "@/server/engine/types";
import { ProductList } from "./product-list";

interface Progress {
  stage: "understand" | "search" | "select";
  understood: Understood | null;
  found: number | null;
}
type Outcome = Extract<SearchEvent, { type: "clarify" | "done" | "error" }>;

const start: Progress = { stage: "understand", understood: null, found: null };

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
export function Results({ query, skipClarification, filters }: { query: string; skipClarification: boolean; filters: SearchFilters }) {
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
          body: JSON.stringify({ query, skipClarification, filters: { minPrice, maxPrice, searchIndex } }),
          signal: abort.signal,
        });
        await readEvents(response, (event) => {
          if (event.type !== "stage") return finish(event);
          if (abort.signal.aborted) return;
          setProgress((current) => ({
            stage: event.stage,
            understood: event.stage === "search" ? event.understood : current.understood,
            found: event.stage === "select" ? event.found : current.found,
          }));
        });
      } catch {
        // The connection dropped: handled below like an answer that ended early.
      }
      if (!settled) finish({ type: "error", code: "unavailable" });
    })();
    return () => abort.abort();
  }, [query, skipClarification, minPrice, maxPrice, searchIndex, attempt]);

  const retry = () => {
    setProgress(start);
    setOutcome(null);
    setAttempt((count) => count + 1);
  };

  return (
    <section aria-live="polite" aria-busy={!outcome}>
      {progress.understood && (
        <p className="mb-5 text-mute">
          <span className="font-medium text-ink">Hai chiesto:</span> {understoodText(progress.understood, "EUR")}
        </p>
      )}
      {!outcome && <Steps {...progress} />}
      {outcome?.type === "clarify" && <Clarify query={query} {...outcome} />}
      {outcome?.type === "error" && <Failure code={outcome.code} retry={retry} />}
      {outcome?.type === "done" &&
        (outcome.picks.length ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold sm:text-xl tracking-tight">
                {outcome.picks.length === 1 ? "1 prodotto selezionato" : `${outcome.picks.length} prodotti selezionati`}
              </h2>
              <label>
                <span className="sr-only">Ordina per</span>
                <select
                  value={order}
                  onChange={(event) => setOrder(event.target.value as Order)}
                  className="min-h-11 rounded-xl border border-brand/40 bg-sky px-3 font-semibold"
                >
                  <option value="recommended">Consigliati</option>
                  <option value="discount">Sconto maggiore</option>
                  <option value="price">Prezzo più basso</option>
                </select>
              </label>
            </div>
            <ProductList picks={sortPicks(outcome.picks, order)} leadId={outcome.picks[0]!.id} checkedAt={outcome.checkedAt} />
          </>
        ) : (
          <Nothing />
        ))}
    </section>
  );
}

function Steps({ stage, found }: Progress) {
  const steps = [
    { id: "understand", label: "Leggiamo la richiesta" },
    { id: "search", label: "Cerchiamo nel catalogo Amazon" },
    {
      id: "select",
      label: found === null ? "Confrontiamo prezzi e sconti" : `Confrontiamo prezzi e sconti di ${found} prodotti`,
    },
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
          {index < current && <span className="sr-only">: completato</span>}
        </li>
      ))}
    </ol>
  );
}

function Clarify({ query, question, options }: { query: string; question: string; options: string[] }) {
  const href = (text: string, skip = false) => ({ pathname: "/cerca", query: { q: text, ...(skip && { diretta: "1" }) } });
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">{question}</h2>
      <ul className="mt-6 flex flex-wrap gap-3">
        {options.map((option) => (
          <li key={option}>
            <Link
              href={href(`${query}, ${option}`)}
              className="inline-flex min-h-12 items-center rounded-xl border border-brand px-5 font-semibold text-brand transition-colors hover:bg-sky"
            >
              {option}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={href(query, true)} className="link mt-6 inline-block py-2">Cerca comunque</Link>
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

function Failure({ code, retry }: { code: SearchErrorCode; retry: () => void }) {
  const message = errorText[code];
  return (
    <Message title={message.title}>
      <p>{message.text}</p>
      {message.retry && <button onClick={retry} className="button">Riprova</button>}
    </Message>
  );
}

function Nothing() {
  return (
    <Message title="Non abbiamo trovato un'offerta da consigliarti">
      <p>Prova ad alzare il prezzo massimo, a togliere una caratteristica o a usare parole diverse.</p>
    </Message>
  );
}
