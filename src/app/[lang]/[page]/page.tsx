import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { container } from "@/components/chrome";
import { ui } from "@/i18n";
import { href, langs, routes } from "@/i18n/config";
import { pages, type InfoRoute } from "@/i18n/pages";
import { pageLinks, readLang } from "@/lib/page";

const infoRoutes: InfoRoute[] = ["how", "affiliation", "privacy", "cookie", "terms"];

export const generateStaticParams = () => langs.flatMap((lang) => infoRoutes.map((route) => ({ lang, page: routes[route].it })));

async function read(params: PageProps<"/[lang]/[page]">["params"]) {
  const lang = await readLang(params);
  const { page } = await params;
  const route = infoRoutes.find((name) => routes[name].it === page);
  if (!route) notFound();
  return { lang, route, copy: pages[lang][route] };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[page]">): Promise<Metadata> {
  const { lang, route, copy } = await read(params);
  return { title: copy.title, ...(copy.description && { description: copy.description }), alternates: pageLinks(lang, route) };
}

export default async function InfoPage({ params }: PageProps<"/[lang]/[page]">) {
  const { lang, route, copy } = await read(params);
  return (
    <div className={`${container} pt-10`}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{copy.title}</h1>
      <div className="prose mt-6">{copy.body}</div>
      {route === "how" && <Link href={href(lang, "home")} className="button mt-8">{ui[lang].deals.search}</Link>}
    </div>
  );
}
