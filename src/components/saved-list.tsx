"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import type { ListAnswer } from "@/lib/search-events";
import { ProductList } from "./product-list";
import { Failure } from "./results";
import { readSaved, removeSaved, useSaved } from "./save-button";

export function SavedList({ lang }: { lang: Lang }) {
  const copy = ui[lang].list;
  const saved = useSaved();
  const [attempt, setAttempt] = useState(0);
  // What was asked is kept, so that a heart removed by mistake can be put back before leaving the page.
  const [result, setResult] = useState<{ asked: string[]; answer: ListAnswer | null } | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      const asked = readSaved();
      let answer: ListAnswer | null = null;
      if (asked.length) {
        try {
          const response = await fetch("/api/list", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ids: asked }),
            signal: abort.signal,
          });
          answer = (await response.json()) as ListAnswer;
        } catch {
          answer = { code: "unavailable" };
        }
      }
      if (!abort.signal.aborted) setResult({ asked, answer });
    })();
    return () => abort.abort();
  }, [attempt]);

  if (!result) return <p role="status">{copy.loading}</p>;
  const { asked, answer } = result;
  if (!answer) {
    return (
      <div className="max-w-xl space-y-4 leading-relaxed">
        <h2 className="text-2xl font-bold tracking-tight">{copy.emptyTitle}</h2>
        <p>{copy.emptyText}</p>
        <Link href={href(lang, "search")} className="button">{ui[lang].nav.searchLong}</Link>
      </div>
    );
  }
  if ("code" in answer) {
    return <Failure lang={lang} code={answer.code} retry={() => { setResult(null); setAttempt((count) => count + 1); }} />;
  }
  const gone = asked.filter((id) => saved.includes(id) && !answer.picks.some((pick) => pick.id === id));
  return (
    <>
      {gone.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-mist px-4 py-2">
          <p>{copy.gone(gone.length)}</p>
          <button type="button" onClick={() => removeSaved(gone)} className="link min-h-11 cursor-pointer">{copy.removeGone}</button>
        </div>
      )}
      {answer.picks.length > 0 && <ProductList lang={lang} picks={answer.picks} checkedAt={answer.checkedAt} leadId="" />}
    </>
  );
}
