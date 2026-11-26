# NEXT SESSION — Gekko

**Abra o Claude Code em `D:\Workspaces\LIFE_OS`** (não em System32).

## Estado atual (2026-11-26)
Fase 1 em andamento. O scaffold está pronto e verificado:
- Monorepo pnpm 12 + Turborepo; `packages/core` (Zod) e `packages/tokens`, ambos com testes; `apps/web` (Next.js 16.4, Tailwind 4).
- Supabase local rodando no Docker (Postgres 17). Ainda **sem migrations**.
- git iniciado na branch `main`, **sem nenhum commit**.

## Última etapa concluída
Scaffold do monorepo + Supabase local (`pnpm turbo run test typecheck` e `next build` verdes).

## Arquivos importantes
- `docs/MASTER_PLAN.md`, `docs/PROGRESS.md`, `docs/DATABASE.md` (§2–§6)
- `packages/core/src/tasks/schema.ts`, `packages/tokens/src/tokens.ts`
- `apps/web/app/layout.tsx` (injeção dos tokens), `supabase/config.jsonc`

## Comandos
```
pnpm db:start      # supabase start (logflare/vector podem ser excluídos com -x para poupar RAM)
pnpm test          # vitest via turbo
pnpm typecheck
pnpm --filter @gekko/web dev
pnpm test:db       # pgTAP (depois das migrations)
```

## Problemas pendentes
1. PRD completo ausente → salvar em `docs/PRD.md` e reconciliar `FEATURES.md`.
2. Arquitetura (ADRs 001–008) ainda não aprovada formalmente.
3. Skills `supabase/agent-skills` não instaladas (aguardam autorização).
4. Primeiro commit não feito (aguarda autorização).

## Próxima tarefa exata
Fase 1, passo 2: **migrations 1–3 com pgTAP escrito antes** (DATABASE.md §6).
1. `supabase/tests/00_rls_enabled.sql`: falha se alguma tabela de `public` estiver sem RLS.
2. `supabase/tests/01_identity.sql` + migration `extensions` + `identity` (profiles, user_preferences, trigger de signup).
3. `supabase/tests/02_workspaces.sql` (usuários A/B/C, limite de 10 com convites pendentes, aceite com e-mail errado) + migration `workspaces` (tabelas, helpers `is_workspace_member`/`can_access`, RPCs `create_workspace`/`invite_member`/`accept_invite`/`remove_member`/`leave_workspace`).
4. `pnpm test:db` verde → `supabase gen types` → `packages/data`.

## Instruções para continuar
1. Ler MASTER_PLAN.md → PROGRESS.md → este arquivo.
2. Se o Docker não responder: abrir o Docker Desktop e depois rodar `pnpm db:start`.
3. Seguir a "Ordem dentro de cada fase" do MASTER_PLAN.md.
4. Ao final: atualizar PROGRESS.md, MASTER_PLAN.md e este arquivo.
