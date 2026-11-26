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

## Em desenvolvimento
Nada em aberto. Próximo passo: migrations 1–3 com pgTAP (ver NEXT_SESSION.md).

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
- 2026-11-26: Vitest em core (6/6) e tokens (4/4, incluindo contraste WCAG AA dos dois temas); typecheck em todos os pacotes; `next build` de produção.
