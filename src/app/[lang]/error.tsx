"use client";

import { useParams } from "next/navigation";
import { ui } from "@/i18n";
import { defaultLang, isLang } from "@/i18n/config";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const params = useParams();
  const { crash, results } = ui[isLang(params.lang) ? params.lang : defaultLang];
  return (
    <div className="mx-auto max-w-[70rem] space-y-4 px-5 pt-16 sm:px-8">
      <h1 className="text-3xl font-bold tracking-tight">{crash.title}</h1>
      <p>{crash.text}</p>
      <button onClick={reset} className="button">{results.retry}</button>
    </div>
  );
}
