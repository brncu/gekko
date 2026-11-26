import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();
  const name = profile?.display_name || user.email;

  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-[10px] border border-border bg-surface-1 p-8">
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Gekko</p>
        <h1 className="mt-3 text-[28px] font-semibold leading-tight text-text">Olá, {name}</h1>
        <p className="mt-4 text-sm text-text-muted">Suas tarefas aparecem aqui no próximo passo.</p>
        <form action={signOut} className="mt-6">
          <button type="submit" className="text-sm text-text-muted underline-offset-4 hover:text-text hover:underline">
            Sair
          </button>
        </form>
      </div>
    </main>
  );
}
