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
3. Creare il progetto Supabase, eseguire `supabase/migrations/0001_init.sql` e impostare `SUPABASE_*`. Senza database, limiti e cache non sono condivisi tra le istanze.
4. Compilare `COMPANY_*` e `SITE_URL`.
5. Far rivedere le pagine legali.
6. Provare ricerche reali: i test usano risposte costruite sulla documentazione, non l'API vera.
