"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { taskInputSchema } from "@gekko/core";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}

export type TaskFormState = { error?: string; title?: string; due_date?: string };

export async function addTask(_prev: TaskFormState, form: FormData): Promise<TaskFormState> {
  const raw = { title: String(form.get("title") ?? ""), due_date: String(form.get("due_date") ?? "") };
  const parsed = taskInputSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, ...raw };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert(parsed.data);
  if (error) return { error: "Não foi possível salvar. Tente de novo.", ...raw };

  revalidatePath("/");
  return {};
}

const id = z.uuid();

// Ações públicas por definição: validam o id; o RLS garante que só mexe no que é seu.
export async function toggleTask(taskId: string, done: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ completed_at: done ? new Date().toISOString() : null })
    .eq("id", id.parse(taskId));
  if (error) throw new Error("Não foi possível atualizar a tarefa.");
  revalidatePath("/");
}

export async function deleteTask(taskId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id.parse(taskId));
  if (error) throw new Error("Não foi possível apagar a tarefa.");
  revalidatePath("/");
}
