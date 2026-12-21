import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Cookie Policy", alternates: { canonical: "/cookie" } };

export default function CookiePage() {
  return (
    <TextPage title="Cookie Policy">
      <p className="text-lg">FYNDO non installa cookie e non usa strumenti di tracciamento.</p>
      <p>
        Per questo non trovi un banner di consenso. Se in futuro introdurremo cookie non necessari, chiederemo prima il
        tuo consenso.
      </p>
      <h2>Quando passi ad Amazon</h2>
      <p>
        Se apri il link di un prodotto arrivi su Amazon, che usa cookie propri, compresi quelli che attribuiscono
        l&apos;acquisto a FYNDO. Puoi gestirli dalle impostazioni di Amazon e del tuo browser.
      </p>
    </TextPage>
  );
}
