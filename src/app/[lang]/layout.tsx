import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { Footer, Header } from "@/components/chrome";
import { siteUrl } from "@/config/site";
import { ui } from "@/i18n";
import { langs } from "@/i18n/config";
import { readLang } from "@/lib/page";
import "../globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { meta, locale } = ui[await readLang(params)];
  return {
    metadataBase: siteUrl,
    title: { default: meta.title, template: "%s | FYNDO" },
    description: meta.description,
    openGraph: { siteName: "FYNDO", type: "website", locale: locale.replace("-", "_") },
    twitter: { card: "summary_large_image" },
    // Dark Reader, also built into some browsers, leaves the page alone when it finds this.
    other: { "darkreader-lock": "true" },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "only light" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await readLang(params);
  return (
    <html lang={lang} className={figtree.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-paper focus:p-4">
          {ui[lang].skip}
        </a>
        <Header lang={lang} />
        <main id="main" className="flex-1 pb-24">{children}</main>
        <Footer lang={lang} />
        <BottomNav lang={lang} />
      </body>
    </html>
  );
}
