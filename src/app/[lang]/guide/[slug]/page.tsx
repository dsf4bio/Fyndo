import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { container } from "@/components/chrome";
import { SearchBar } from "@/components/search-bar";
import { guides } from "@/content/guides";
import { defaultLang } from "@/i18n/config";
import { readLang } from "@/lib/page";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ lang, slug }) => ({ lang, slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/guide/[slug]">): Promise<Metadata> {
  const lang = await readLang(params);
  const { slug } = await params;
  const guide = guides.find((entry) => entry.lang === lang && entry.slug === slug);
  return guide ? { title: guide.title, description: guide.description, alternates: { canonical: `${lang === defaultLang ? "" : `/${lang}`}/guide/${slug}` } } : {};
}

export default async function GuidePage({ params }: PageProps<"/[lang]/guide/[slug]">) {
  const lang = await readLang(params);
  const { slug } = await params;
  const guide = guides.find((entry) => entry.lang === lang && entry.slug === slug);
  if (!guide) notFound();
  return (
    <article className={`${container} pt-10`}>
      <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
      <div className="prose mb-12">
        {guide.sections.map(({ heading, paragraphs }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
      </div>
      <SearchBar lang={lang} defaultValue={guide.search} />
    </article>
  );
}
