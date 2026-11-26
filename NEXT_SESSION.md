# NEXT SESSION — Gekko

**Trabalhe a partir da pasta `D:\Workspaces\LIFE_OS`.**

## ⚠️ Escopo: SIMPLES
App pessoal para **um amigo** marcar as coisas dele (tarefas, agenda, lembretes). Nada de extras. Ver "Decisão de escopo" em PROGRESS.md.

## Estado atual (2026-11-27)
- Monorepo pnpm 12 + Turborepo: `@gekko/core` (Zod), `@gekko/tokens` (cores do logo), `@gekko/web` (Next 16.4, Tailwind 4).
- Supabase local (Docker): migrations `base`, `identity` (profiles, user_preferences, trigger de signup) e `workspaces` (espaços, membros, convites, limite de 10). pgTAP 32/32.
- Login no web funcionando (e-mail + senha, `/entrar`, `proxy.ts`). `apps/web/.env.local` é gerado a partir do `supabase status` (está no gitignore).
- O Playwright MCP não roda aqui (Chrome não instalado). Testes de fluxo foram feitos por HTTP.

## Arquivos importantes
- `supabase/migrations/*`, `supabase/tests/*`
- `packages/core/src/tasks/schema.ts`, `packages/tokens/src/tokens.ts`
- `apps/web/app/layout.tsx`

## Comandos
```
pnpm db:start      # abrir o Docker Desktop antes
pnpm db:reset      # reaplica migrations
pnpm test:db       # pgTAP
pnpm test          # vitest
pnpm --filter @gekko/web dev
```

## Pendências
1. Arquivos do logo (PNG/SVG) para `apps/web/public/`.
2. Confirmar com o amigo quais módulos ele quer de verdade (proposta mínima: tarefas + agenda + lembretes).

## Próxima tarefa exata
### Deploy (no ar desde 2026-11-27): https://gekko-guilherme-silva4.vercel.app, nas contas do usuário, transferíveis ao amigo depois
- GitHub: https://github.com/brncu/gekko (privado, branch main).
- Supabase nuvem: projeto `gekko` (ref `nbugzljjtostqrfpazun`, sa-east-1, grátis). As 4 migrations foram aplicadas via MCP (os nomes no histórico remoto diferem dos arquivos locais: usar MCP `apply_migration` para as próximas, ou reconciliar antes de usar `supabase db push`).
- Vercel: projeto `gekko` (`prj_1pQXuOLupVKfGNVdVV5cjBMAMeWw`, team guilherme-silva4), rootDirectory `apps/web`, Node 24, variáveis NEXT_PUBLIC_SUPABASE_* configuradas, Vercel Authentication só em previews.
- Passo a passo para o amigo: `PRIMEIROS_PASSOS.md`.
- Pendente (manual, no painel do Supabase → Authentication; ninguém tem login no momento): desligar "Confirm email" (o SMTP padrão não entrega e-mails para fora do time) e definir Site URL = https://gekko-guilherme-silva4.vercel.app. Depois que o amigo se cadastrar, considerar desligar "Allow new users to sign up".

Tarefas prontas (2026-11-27). Próximo, a combinar com o amigo:
- **Colocar no ar** para ele usar: Supabase na nuvem + Vercel, nas contas dele; aplicar as migrations e configurar as variáveis.
- Ou mais funções: lembretes, agenda, compartilhar tarefa num espaço pela tela (o banco já suporta).

## Instruções
1. Ler PROGRESS.md e este arquivo.
2. Docker fechado? Abrir o Docker Desktop e rodar `pnpm db:start`.
3. Ao final: atualizar PROGRESS.md e este arquivo.
