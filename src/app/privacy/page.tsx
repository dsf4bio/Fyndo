import type { Metadata } from "next";
import { CompanyDetails, TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <TextPage title="Privacy Policy">
      <p className="text-lg">FYNDO non richiede un account e non crea profili dei visitatori.</p>
      <h2>Titolare del trattamento</h2>
      <CompanyDetails />
      <h2>Quali dati trattiamo</h2>
      <ul>
        <li>
          <strong>Testo della ricerca.</strong> Serve a trovare i prodotti. Non lo colleghiamo alla tua identità e non
          conserviamo il testo nel nostro database. Conserviamo per circa 24 ore i criteri ricavati, per non ripetere la stessa
          analisi. Non scrivere dati personali nella ricerca.
        </li>
        <li>
          <strong>Indirizzo IP.</strong> Serve a far funzionare il sito e a limitare gli abusi. Per contare le ricerche ne
          usiamo una versione cifrata in modo irreversibile, che cambia ogni giorno.
        </li>
        <li>
          <strong>Dati tecnici sugli errori.</strong> Servono a correggere i malfunzionamenti. Escludiamo il testo della
          ricerca.
        </li>
      </ul>
      <h2>Base giuridica</h2>
      <p>
        Trattiamo il testo della ricerca per fornire il servizio che chiedi (art. 6.1.b GDPR). Trattiamo gli altri dati
        per il legittimo interesse alla sicurezza e al funzionamento del sito (art. 6.1.f GDPR).
      </p>
      <h2>Chi riceve i dati</h2>
      <ul>
        <li><strong>OpenAI</strong> riceve il testo della ricerca per interpretarlo.</li>
        <li>
          <strong>Amazon</strong> riceve dal nostro server i criteri di ricerca. Le immagini dei prodotti si caricano dai
          server di Amazon, che quindi riceve il tuo indirizzo IP. Quando apri un link si applica l&apos;informativa di Amazon.
        </li>
        <li>I fornitori di <strong>hosting, database e controllo degli errori</strong> trattano i dati per nostro conto.</li>
      </ul>
      <p>
        Alcuni fornitori possono trattare dati fuori dallo Spazio economico europeo, sulla base delle garanzie previste
        dagli articoli 44 e seguenti del GDPR.
      </p>
      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione e portabilità dei dati, oppure opporti al
        trattamento, scrivendo al titolare. Puoi anche presentare reclamo al Garante per la protezione dei dati personali.
      </p>
    </TextPage>
  );
}
