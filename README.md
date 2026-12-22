# FYNDO

Descrivi cosa cerchi e ricevi al massimo cinque prodotti, scelti per pertinenza e convenienza verificata.

Architettura, regole del ranking e limiti delle API: [docs/ARCHITETTURA.md](docs/ARCHITETTURA.md).

## Avvio

Serve Node.js 22 o successivo.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Senza credenziali il sito funziona, ma la ricerca dichiara di non essere attiva. Non esistono dati di esempio.

## Controlli

```bash
npm run typecheck
npm test
npm run build
```

## Prima del lancio

1. Ottenere l'accesso alla Creators API e compilare le variabili `AMAZON_IT_*`.
2. Impostare `ANTHROPIC_API_KEY`.
3. Impostare un limite di spesa mensile nella Console di Anthropic.
4. Compilare `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_EMAIL` e `SITE_URL`. `COMPANY_VAT` solo se esiste una partita IVA.
5. Far rivedere le pagine legali.
6. Provare ricerche reali: i test usano risposte costruite sulla documentazione, non l'API vera.

## Facoltativi

Il sito funziona senza database e senza account. Prima di attivare uno di questi servizi, aggiungerlo alla Privacy Policy nelle tre lingue.

- **Supabase** (`SUPABASE_*`, con `supabase/migrations/0001_init.sql`): condivide limiti e cache tra i server. Senza, ogni server conta per conto suo e i limiti sono meno precisi.
- **Sentry** (`SENTRY_DSN`): raccoglie gli errori del server.
