import { siteUrl } from "@/config/site";

/** Same identity on every page, so that search engines and assistants see one publisher. */
export const organization = {
  "@type": "Organization",
  "@id": new URL("/#organization", siteUrl).href,
  name: "FYNDO",
  url: siteUrl.href,
  logo: new URL("/apple-icon", siteUrl).href,
};

/** Structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
