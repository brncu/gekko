export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-[10px] border border-border bg-surface-1 p-8">
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Gekko</p>
        <h1 className="mt-3 text-[28px] font-semibold leading-tight text-text">
          Organize sua vida.
          <br />
          Construa seu futuro.
        </h1>
        <p className="mt-4 text-sm text-text-muted">
          Fundação em construção — autenticação chega na próxima etapa da Fase 1.
        </p>
      </div>
    </main>
  );
}
