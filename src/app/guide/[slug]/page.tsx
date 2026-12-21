import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { container } from "@/components/chrome";
import { SearchBar } from "@/components/search-bar";
import { guides } from "@/content/guides";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((entry) => entry.slug === slug);
  return guide ? { title: guide.title, description: guide.description, alternates: { canonical: `/guide/${slug}` } } : {};
}

export default async function GuidePage({ params }: PageProps<"/guide/[slug]">) {
  const { slug } = await params;
  const guide = guides.find((entry) => entry.slug === slug);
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
      <SearchBar defaultValue={guide.search} />
    </article>
  );
}
