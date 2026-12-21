import Link from "next/link";
import { siteUrl } from "@/config/site";
import { JsonLd } from "./json-ld";

/** Path to the current page. The last step is the page itself and is not a link. */
export function Breadcrumb({ steps }: { steps: { name: string; path: string }[] }) {
  return (
    <>
      <ol className="mb-4 flex flex-wrap gap-x-2 text-sm text-mute">
        {steps.slice(0, -1).map(({ name, path }) => (
          <li key={path}>
            <Link href={path} className="inline-block py-1 hover:text-brand hover:underline">{name}</Link>
            <span aria-hidden className="ml-2">/</span>
          </li>
        ))}
        <li aria-current="page" className="py-1">{steps.at(-1)!.name}</li>
      </ol>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: steps.map(({ name, path }, index) => ({
            "@type": "ListItem", position: index + 1, name, item: new URL(path, siteUrl).href,
          })),
        }}
      />
    </>
  );
}
