import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { container } from "@/components/chrome";
import { GuideLinks } from "@/components/guide-links";
import { JsonLd, organization } from "@/components/json-ld";
import { SearchBar } from "@/components/search-bar";
import { siteUrl } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { ui } from "@/i18n";
import { href, langs } from "@/i18n/config";
import { readLang } from "@/lib/page";

export const dynamicParams = false;
export const generateStaticParams = () => langs.flatMap((lang) => guides[lang].map(({ slug }) => ({ lang, slug })));

async function read(params: PageProps<"/[lang]/guide/[slug]">["params"]) {
  const lang = await readLang(params);
  const { slug } = await params;
  const guide = guides[lang].find((entry) => entry.slug === slug);
  if (!guide) notFound();
  return { lang, guide };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guide/[slug]">): Promise<Metadata> {
  const { lang, guide } = await read(params);
  return { title: guide.title, description: guide.description, alternates: { canonical: guidePath(lang, guide.slug) } };
}

export default async function GuidePage({ params }: PageProps<"/[lang]/guide/[slug]">) {
  const { lang, guide } = await read(params);
  const copy = ui[lang].guides;
  const path = guidePath(lang, guide.slug);
  return (
    <div className={`${container} pt-6`}>
      <Breadcrumb
        steps={[
          { name: "FYNDO", path: href(lang, "home") },
          { name: copy.title, path: guidePath(lang) },
          { name: guide.title, path },
        ]}
      />
      <JsonLd
        data={{
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          datePublished: guide.published,
          dateModified: guide.updated,
          inLanguage: lang,
          mainEntityOfPage: new URL(path, siteUrl).href,
          image: new URL(`/${lang}/opengraph-image`, siteUrl).href,
          author: organization,
          publisher: organization,
        }}
      />
      <article>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
        <p className="mt-3 text-sm text-mute">
          {copy.updated}{" "}
          <time dateTime={guide.updated}>
            {new Intl.DateTimeFormat(ui[lang].locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(guide.updated))}
          </time>
        </p>
        <div className="prose mt-6">
          <p className="text-lg">{guide.intro}</p>
          <section>
            <h2>{copy.summary}</h2>
            <ul>{guide.summary.map((point) => <li key={point}>{point}</li>)}</ul>
          </section>
          {guide.sections.map(({ heading, paragraphs, list }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {list && <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul>}
            </section>
          ))}
          {guide.source && (
            <p className="text-sm">
              {copy.source}: <a className="link" href={guide.source.url} rel="noopener">{guide.source.label}</a>
            </p>
          )}
        </div>
      </article>
      <section className="mt-12 rounded-3xl bg-mist p-5 sm:p-8">
        <h2 className="mb-4 text-xl font-bold">{copy.searchNow}</h2>
        <SearchBar lang={lang} defaultValue={guide.search} />
      </section>
      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">{copy.others}</h2>
        <GuideLinks lang={lang} items={guides[lang].filter((entry) => entry !== guide)} />
      </section>
    </div>
  );
}
