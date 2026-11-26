# TESTING — Gekko

## 1. Pirâmide

| Nível | Ferramenta | O que cobre | Onde |
|---|---|---|---|
| Unidade | Vitest | `packages/core`: recorrência, XP/níveis, streaks, finanças, schemas Zod | `packages/*/src/**/*.test.ts` |
| Banco | pgTAP (`supabase test db`) | **RLS** (dono / membro / estranho), RPCs, limite de 10, triggers de XP, FKs cruzadas | `supabase/tests/*.sql` |
| Componentes | Vitest + Testing Library (web); jest-expo (mobile) | Estados de loading, erro e vazio; formulários | junto do componente |
| API/IA | Vitest com o modelo mockado | Política de confirmação, validação de args, registro em `ai_actions` | `apps/web/app/api/ai/**` |
| E2E web | Playwright | Fluxos críticos: signup → tarefa → concluir → XP; convite → aceitar; limite de 10 | `apps/web/e2e` |
| E2E mobile | Maestro | Login, criar tarefa, hábito do dia | `apps/mobile/.maestro` |

## 2. Regras

- **TDD**: o teste é escrito antes da implementação, principalmente em `core` e RLS.
- Um módulo só é "concluído" com: testes unitários de regra + pgTAP das tabelas + 1 E2E do fluxo principal, todos passando.
- Testes de RLS usam pelo menos 3 usuários: A (dono), B (membro do espaço de A), C (estranho). Cada tabela tem um teste "C não lê, não escreve" e "B não lê o pessoal de A".
- Teste de concorrência para o limite de 10 (duas transações aceitando o 10º convite).
- Sem dados fictícios persistidos: o `seed.sql` é só para dev local e nunca roda em produção.

## 3. Ambiente de teste

- **Decidido (2026-11-26):** Docker Desktop local (WSL2) → `supabase start` + `supabase test db`.
- RAM da máquina: 12 GB. Limitar o WSL a ~6 GB em `%UserProfile%\.wslconfig` para o Supabase local não travar o PC.
- CI: GitHub Actions com `supabase start` (Docker disponível no runner), lint, typecheck, Vitest, pgTAP e Playwright.

## 4. Comandos (planejados)

```
pnpm test          # vitest em todos os pacotes (turbo)
pnpm test:db       # supabase test db
pnpm test:e2e      # playwright
pnpm typecheck && pnpm lint
```
