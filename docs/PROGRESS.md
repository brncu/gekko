# PROGRESS — Gekko

## Concluído
| Data | Item | Evidência |
|---|---|---|
| 2026-11-25 | Fase 0: análise do ambiente, auditoria de skills, arquitetura, modelo de dados, plano | `docs/*.md`, `NEXT_SESSION.md` |

| 2026-11-26 | Fase 1, passo 1: git init (branch main), pnpm 12.23 via corepack (instalado no usuário), monorepo pnpm + Turborepo, `tsconfig.base.json` strict | `package.json`, `pnpm-workspace.yaml`, `turbo.json` |
| 2026-11-26 | `packages/core`: `taskInputSchema` (Zod 4) com TDD | 6/6 testes Vitest |
| 2026-11-26 | `packages/tokens`: cores dark/light, espaçamento, raio, motion, `toCssVars`, `contrastRatio` | 4/4 testes. Contraste AA validado nos dois temas |
| 2026-11-26 | Supabase CLI 3.4.0 (devDependency, sem instalação global) + `supabase init` (`supabase/config.jsonc`) | `pnpm exec supabase --version` |

| 2026-11-26 | Docker Desktop 29.9.3 + Supabase local no ar (Postgres 17.12, `supabase start -x logflare,vector`): 12 containers, ~1,9 GB de RAM. Extensões pgtap, pg_cron, pg_trgm e unaccent disponíveis | `docker exec … psql` |
| 2026-11-26 | `apps/web`: Next.js 16.4 + React 19.3 + Tailwind 4.3 integrado ao monorepo; tokens injetados como `--lo-*` → utilitários Tailwind; tema segue o sistema; página inicial sem botões falsos | `pnpm turbo run test typecheck` 5/5 ✓; `next build` ✓ |

| 2026-11-26 | Renomeado para **Gekko** (pacotes `@gekko/*`, prefixo CSS `--gk-*`); accent laranja do logo | commits 7469675, 99acff3 |
| 2026-11-27 | Migrations `base`, `identity` e `workspaces` (versão **simples**: sem activity_log, sem revoke_invite), com RLS em todas as tabelas, convite por token (hash sha256), limite de 10 (RPC + trigger) | `supabase test db`: 4 arquivos, 32/32 ✓; `supabase db lint`: 0 erros |

| 2026-11-27 | Login no web: e-mail + senha (Supabase Auth via `@supabase/ssr`), `proxy.ts` protege rotas e renova a sessão, `/entrar` (entrar/criar conta), "Olá, nome" + Sair. `credentialsSchema` no core (senha ≥ 8, também no `config.jsonc`). `cacheComponents` desligado para simplificar | core 10/10; typecheck 3/3; build ✓; fluxo HTTP 6/6 (redirects, signup, senha fraca 422, página logada) |

| 2026-11-27 | **Tarefas**: migration `tasks` (título, data opcional, concluída; pessoal ou de espaço; dono imutável via grant de colunas), tela na home (adicionar, concluir/desmarcar, apagar, "Atrasada", estado vazio, error.tsx). `taskInputSchema` simplificado (título + data) | core 9/9; pgTAP 45/45; typecheck 5/5; build ✓; ponta a ponta via form sem JS 8/8 |

## Em desenvolvimento
Nada em aberto. Próximo passo: ver NEXT_SESSION.md.

## Decisão de escopo (2026-11-27)
O usuário pediu para manter o projeto **simples**: é um app pessoal para um amigo marcar as coisas dele, não um produto grande. Regras a partir de agora:
- Priorizar o mínimo útil: tarefas + agenda + lembretes.
- Os outros módulos do FEATURES.md só entram se o amigo pedir.
- Sem P1, sem extras "por via das dúvidas".

## Pendente
Ver os pré-requisitos P1–P8 em MASTER_PLAN.md e depois a Fase 1.

## Problemas encontrados
| Data | Problema | Status |
|---|---|---|
| 2026-11-25 | PRD completo não encontrado no disco | Aberto: pedir ao usuário |
| 2026-11-25 | Docker ausente (Supabase local e pgTAP dependem dele) | ✅ Resolvido em 2026-11-26 (Docker Desktop 29.9.3). `.wslconfig` (limite de RAM) **não** foi criado; opcional |
| 2026-11-26 | Terminais abertos antes da instalação não enxergam `docker` no PATH | Abrir um terminal novo, ou prefixar `C:\Program Files\Docker\Docker\resources\bin` no PATH |
| 2026-11-26 | O Supabase CLI 3.x sugere um "experimental stack" e pede para perguntar ao usuário | Não adotado; mantido o stack padrão (estável). Reavaliar se for preciso rodar vários projetos em paralelo |
| 2026-11-26 | O hook GateGuard (ECC) exige justificativa em cada arquivo novo, o que deixa o scaffold lento | Informativo; o usuário pode configurar `GATEGUARD_EXEMPT_GLOBS` para `D:/Workspaces/LIFE_OS/**` |
| 2026-11-25 | pnpm, Supabase CLI, gh CLI, Vercel CLI ausentes (Vercel e Supabase têm MCP conectado) | Aberto: instalar na Fase 1 |
| 2026-11-25 | Sessão do Claude aberta em `C:\Windows\System32`; o projeto foi criado em `D:\Workspaces\LIFE_OS` | Informativo: abrir as próximas sessões na pasta do projeto |

## Decisões
ADR-001 a ADR-008 propostas (ARCHITECTURE.md §11).

## Skills usadas
using-superpowers (bootstrap), princípios do ponytail. Nenhuma skill de implementação.

## Testes executados
- 2026-11-26: Vitest em core (6/6) e tokens (8/8, incluindo contraste WCAG AA e matiz da marca); typecheck em todos os pacotes; `next build` de produção.
- 2026-11-27: pgTAP 32/32 (RLS ligado em tudo; identidade 12; espaços 18). Observação: a rodada "vermelha" antes das migrations foi interrompida, então não foi vista falhando.
