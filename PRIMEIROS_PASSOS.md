# Gekko — primeiros passos

App: https://gekko-guilherme-silva4.vercel.app

## Antes do primeiro cadastro (uma vez só, ~2 min)

Hoje o cadastro **não funciona**: o Supabase está esperando confirmar o e-mail, e o envio de e-mail padrão dele não entrega para contas de fora.

1. Entre em https://supabase.com/dashboard com a conta dona do projeto **gekko**.
2. **Authentication → Sign In / Providers → Email** → desligue **Confirm email** → Save.
3. **Authentication → URL Configuration → Site URL** → `https://gekko-guilherme-silva4.vercel.app` → Save.

## Criar a conta no app

1. Abra o link do app → digite e-mail e uma senha (mínimo 8 caracteres) → **Criar conta**.
2. Pronto: já entra direto na lista de tarefas.

## Opcional

- Depois que todo mundo tiver conta: no Supabase, **Authentication → Sign In / Providers → Allow new users to sign up** → desligar (ninguém mais se cadastra).
- Passar tudo para o nome do amigo:
  - Supabase: *Project Settings → General → Transfer project*.
  - Vercel: *Project → Settings → Transfer*.
  - GitHub: *Settings → Transfer ownership* do repositório `brncu/gekko`.
