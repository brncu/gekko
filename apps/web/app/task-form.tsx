"use client";

import { useActionState } from "react";
import { addTask, type TaskFormState } from "./actions";

export function TaskForm() {
  const [state, action, pending] = useActionState<TaskFormState, FormData>(addTask, {});

  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      <label className="sr-only" htmlFor="title">Nova tarefa</label>
      <input
        id="title"
        name="title"
        required
        maxLength={200}
        placeholder="O que precisa fazer?"
        defaultValue={state.title}
        className="flex-1 rounded-[6px] border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-accent"
      />
      <label className="sr-only" htmlFor="due_date">Data</label>
      <input
        id="due_date"
        name="due_date"
        type="date"
        defaultValue={state.due_date}
        className="rounded-[6px] border border-border bg-bg px-3 py-2 text-sm text-text-muted outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-[6px] bg-accent px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
      >
        {pending ? "Salvando…" : "Adicionar"}
      </button>
      {state.error && <p role="alert" className="text-sm text-danger sm:basis-full">{state.error}</p>}
    </form>
  );
}
