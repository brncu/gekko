import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteTask, signOut, toggleTask } from "./actions";
import { TaskForm } from "./task-form";

type Task = { id: string; title: string; due_date: string | null; completed_at: string | null };

const TZ = "America/Sao_Paulo";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // AAAA-MM-DD
const fmt = (d: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const [{ data: profile }, { data: tasks, error }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).single(),
    supabase
      .from("tasks")
      .select("id, title, due_date, completed_at")
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true })
      .returns<Task[]>(),
  ]);
  if (error) throw new Error("Não foi possível carregar suas tarefas.");

  const pending = tasks.filter((t) => !t.completed_at);
  const done = tasks.filter((t) => t.completed_at);
  const now = today();

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
      <header className="flex items-baseline justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-accent">Gekko</p>
          <h1 className="mt-1 text-[22px] font-semibold text-text">Olá, {profile?.display_name || user.email}</h1>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-sm text-text-muted hover:text-text hover:underline">Sair</button>
        </form>
      </header>

      <section className="mt-8">
        <TaskForm />
      </section>

      <section className="mt-8" aria-label="A fazer">
        {pending.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-border px-4 py-8 text-center text-sm text-text-muted">
            Nada pendente. Adicione a primeira tarefa acima.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-[10px] border border-border bg-surface-1">
            {pending.map((t) => <TaskRow key={t.id} task={t} today={now} />)}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section className="mt-8" aria-label="Feitas">
          <h2 className="mb-2 text-xs font-medium uppercase tracking-widest text-text-muted">Feitas ({done.length})</h2>
          <ul className="divide-y divide-border rounded-[10px] border border-border">
            {done.map((t) => <TaskRow key={t.id} task={t} today={now} />)}
          </ul>
        </section>
      )}
    </main>
  );
}

function TaskRow({ task, today }: { task: Task; today: string }) {
  const done = Boolean(task.completed_at);
  const late = !done && task.due_date !== null && task.due_date < today;

  return (
    <li className="group flex items-center gap-3 px-4 py-3">
      <form action={toggleTask.bind(null, task.id, !done)}>
        <button
          type="submit"
          aria-label={done ? `Desmarcar "${task.title}"` : `Concluir "${task.title}"`}
          className={`flex size-5 items-center justify-center rounded-full border transition-colors ${
            done ? "border-accent bg-accent text-bg" : "border-text-muted hover:border-accent"
          }`}
        >
          {done && <span aria-hidden className="text-[11px] leading-none">✓</span>}
        </button>
      </form>
      <span className={`flex-1 text-sm ${done ? "text-text-muted line-through" : "text-text"}`}>{task.title}</span>
      {task.due_date && (
        <span className={`text-xs ${late ? "text-danger" : "text-text-muted"}`}>
          {late ? "Atrasada · " : ""}
          {fmt(task.due_date)}
        </span>
      )}
      <form action={deleteTask.bind(null, task.id)}>
        <button
          type="submit"
          aria-label={`Apagar "${task.title}"`}
          className="text-xs text-text-muted opacity-0 transition-opacity hover:text-danger focus:opacity-100 group-hover:opacity-100"
        >
          Apagar
        </button>
      </form>
    </li>
  );
}
