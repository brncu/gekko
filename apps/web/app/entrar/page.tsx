"use client";

import { useActionState } from "react";
import { authenticate, type AuthState } from "./actions";

const input =
  "mt-1 w-full rounded-[6px] border border-border bg-bg px-3 py-2 text-sm text-text outline-none transition-colors focus:border-accent";

export default function EntrarPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});

  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <form action={action} className="w-full max-w-sm rounded-[10px] border border-border bg-surface-1 p-8">
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Gekko</p>
        <h1 className="mt-3 text-[22px] font-semibold text-text">Entrar</h1>

        <label className="mt-6 block text-sm text-text-muted">
          E-mail
          <input name="email" type="email" autoComplete="email" required defaultValue={state.email} className={input} />
        </label>
        <label className="mt-4 block text-sm text-text-muted">
          Senha
          <input name="password" type="password" autoComplete="current-password" required minLength={8} className={input} />
        </label>

        {state.error && <p role="alert" className="mt-4 text-sm text-danger">{state.error}</p>}
        {state.info && <p role="status" className="mt-4 text-sm text-success">{state.info}</p>}

        <button
          type="submit"
          name="mode"
          value="signin"
          disabled={pending}
          className="mt-6 w-full rounded-[6px] bg-accent px-3 py-2 text-sm font-medium text-bg transition-opacity disabled:opacity-60"
        >
          {pending ? "Aguarde…" : "Entrar"}
        </button>
        <button
          type="submit"
          name="mode"
          value="signup"
          disabled={pending}
          className="mt-2 w-full rounded-[6px] border border-border px-3 py-2 text-sm text-text transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          Criar conta
        </button>
      </form>
    </main>
  );
}
