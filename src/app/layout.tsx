import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { Footer, Header } from "@/components/chrome";
import { siteUrl } from "@/config/site";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "FYNDO: descrivi cosa cerchi, trova l'offerta migliore", template: "%s | FYNDO" },
  description:
    "Descrivi il prodotto che ti serve. FYNDO confronta prezzi e sconti e ti mostra le offerte più adatte.",
  openGraph: { siteName: "FYNDO", type: "website", locale: "it_IT" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={figtree.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-paper focus:p-4">
          Vai al contenuto
        </a>
        <Header />
        <main id="contenuto" className="flex-1 pb-24">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
