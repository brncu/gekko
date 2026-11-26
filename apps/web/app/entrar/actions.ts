"use server";

import { redirect } from "next/navigation";
import { credentialsSchema } from "@gekko/core";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; info?: string; email?: string };

const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  user_already_exists: "Já existe uma conta com esse e-mail. Tente entrar.",
  email_exists: "Já existe uma conta com esse e-mail. Tente entrar.",
  weak_password: "Senha fraca. Use pelo menos 8 caracteres.",
  over_request_rate_limit: "Muitas tentativas. Espere um pouco e tente de novo.",
  email_not_confirmed: "Confirme seu e-mail antes de entrar.",
};

export async function authenticate(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const parsed = credentialsSchema.safeParse({ email, password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, email };

  const supabase = await createClient();
  const signup = form.get("mode") === "signup";
  const { data, error } = signup
    ? await supabase.auth.signUp(parsed.data)
    : await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: MESSAGES[error.code ?? ""] ?? "Não foi possível continuar. Tente de novo.", email };
  }
  if (!data.session) {
    return { info: "Conta criada. Confira seu e-mail para confirmar.", email };
  }
  redirect("/");
}
