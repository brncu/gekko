"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <div role="alert" className="w-full max-w-sm rounded-[10px] border border-border bg-surface-1 p-8">
        <h1 className="text-lg font-semibold text-text">Algo deu errado</h1>
        <p className="mt-2 text-sm text-text-muted">{error.message || "Tente de novo em instantes."}</p>
        <button onClick={reset} className="mt-6 rounded-[6px] bg-accent px-4 py-2 text-sm font-medium text-bg">
          Tentar de novo
        </button>
      </div>
    </main>
  );
}
