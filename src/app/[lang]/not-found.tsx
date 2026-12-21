"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ui } from "@/i18n";
import { defaultLang, href, isLang } from "@/i18n/config";

export default function NotFound() {
  const params = useParams();
  const lang = isLang(params.lang) ? params.lang : defaultLang;
  const { notFound, deals } = ui[lang];
  return (
    <div className="mx-auto max-w-[70rem] space-y-4 px-5 pt-16 sm:px-8">
      <h1 className="text-3xl font-bold tracking-tight">{notFound.title}</h1>
      <p>{notFound.text}</p>
      <Link href={href(lang, "home")} className="button">{deals.search}</Link>
    </div>
  );
}
