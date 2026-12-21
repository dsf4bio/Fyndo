"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-[70rem] space-y-4 px-5 pt-16 sm:px-8">
      <h1 className="text-3xl font-bold tracking-tight">Qualcosa non ha funzionato</h1>
      <p>L&apos;errore è stato registrato. Puoi riprovare subito.</p>
      <button onClick={reset} className="button">Riprova</button>
    </div>
  );
}
