import type { Metadata } from "next";
import { CompanyDetails, TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Termini di utilizzo", alternates: { canonical: "/termini" } };

export default function TermsPage() {
  return (
    <TextPage title="Termini di utilizzo">
      <h2>Chi offre il servizio</h2>
      <CompanyDetails />
      <h2>Che cosa fa FYNDO</h2>
      <p>
        FYNDO è un servizio gratuito che cerca e seleziona prodotti in vendita su Amazon. Non vende prodotti e non è parte
        del contratto di acquisto, che concludi con Amazon o con il venditore.
      </p>
      <h2>Prezzi e informazioni sui prodotti</h2>
      <p>
        Le informazioni arrivano da Amazon e possono cambiare in ogni momento. Valgono sempre il prezzo, la disponibilità
        e la descrizione mostrati su Amazon quando acquisti. Prima di ordinare controlla che il prodotto abbia le
        caratteristiche che ti servono.
      </p>
      <h2>Prezzi insoliti</h2>
      <p>
        La dicitura “Prezzo insolito” segnala un prezzo molto basso. Non garantisce che il venditore lo mantenga o che
        l&apos;ordine venga evaso.
      </p>
      <h2>Uso corretto</h2>
      <p>
        Non è consentito interrogare il servizio con strumenti automatici, aggirarne i limiti o estrarne sistematicamente i
        contenuti.
      </p>
      <h2>Legge applicabile</h2>
      <p>Si applica la legge italiana. Restano validi i diritti che la legge riconosce ai consumatori.</p>
    </TextPage>
  );
}
