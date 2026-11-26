# SKILLS AUDIT — Gekko

Auditoria feita em 2026-11-25. Os dados vêm de `~/.claude/skills`, dos plugins (ecc, superpowers, anthropic-skills), dos servidores MCP conectados e da API do GitHub.

Nenhuma skill foi instalada nesta sessão.

## 1. Tabela geral

| Skill | Área | Disponibilidade | Utilidade |
|---|---|---|---|
| superpowers:brainstorming | Processo / escopo | Instalada | Alta |
| superpowers:writing-plans | Planejamento | Instalada | Alta |
| superpowers:test-driven-development | Testes | Instalada | Alta |
| superpowers:systematic-debugging | Debugging | Instalada | Alta |
| superpowers:verification-before-completion | Qualidade | Instalada | Alta |
| superpowers:subagent-driven-development | Execução | Instalada | Média |
| ponytail / ponytail-review / ponytail-debt | Governança (CLAUDE.md) | Instalada | Alta |
| ecc:architecture-decision-records | Arquitetura / docs | Instalada | Alta |
| ecc:hexagonal-architecture | Clean Architecture | Instalada | Média |
| ecc:typescript-patterns | TypeScript | Instalada | Alta |
| ecc:nextjs-turbopack | Next.js | Instalada | Média |
| vercel-react-best-practices | React / Next.js | Instalada | Alta |
| vercel-composition-patterns | Componentes React | Instalada | Alta |
| vercel-react-native-skills | React Native / Expo | Instalada | Alta |
| ecc:react-native-patterns | React Native | Instalada | Média (sobrepõe a anterior) |
| ecc:react-testing | Testes React | Instalada | Alta |
| ecc:postgres-patterns | PostgreSQL | Instalada | Alta |
| ecc:database-migrations | Migrations | Instalada | Alta |
| **supabase** (supabase/agent-skills) | Supabase | **Ausente** (MIT, 3,1k★, mantida pela Supabase) | **Alta** |
| **supabase-postgres-best-practices** | Postgres / RLS | **Ausente** (mesmo repositório) | **Alta** |
| Supabase MCP | Supabase (projeto, SQL, advisors, tipos) | Conectado | Alta |
| Vercel MCP + deploy-to-vercel | Hosting / CI | Conectado / Instalada | Alta (Fases 1 e 8) |
| ecc:security-review / security-audit | Segurança | Instalada | Alta |
| ecc:api-design | API design | Instalada | Média |
| privacy-by-design / data-privacy-controls | Privacidade | Instalada | Média |
| gdpr-data-handling | LGPD/GDPR | Instalada | Baixa (grupo de amigos) |
| frontend-design | UI | Instalada | Alta |
| design-taste-frontend / taste-skill / impeccable | Gosto visual, anti-"cara de IA" | Instalada | Alta (usar **uma** como referência principal) |
| emil-design-eng / microinteractions | Microinterações | Instalada | Alta |
| ui-ux-pro-max | UX / paletas | Instalada | Média |
| ecc:design-system | Design system | Instalada | Alta |
| shadcn / tailwind-patterns | Componentes web | Instalada | Alta |
| web-typography / web-design-guidelines | Tipografia / revisão | Instalada | Média |
| ecc:accessibility / ecc:frontend-a11y / agente a11y-architect | Acessibilidade | Instalada | Alta |
| dataviz | Gráficos (finanças, estatísticas) | Instalada | Alta (Fases 4–5) |
| claude-api | IA / tool calling | Instalada | Alta (Fase 6) |
| ecc:cost-aware-llm-pipeline / ecc:prompt-caching-strategy | Custo de IA | Instalada | Média |
| playwright-skill / webapp-testing / ecc:e2e-testing | E2E web | Instalada | Alta |
| ecc:deployment-patterns / ecc:github-ops | CI/CD | Instalada | Média |
| ecc:living-docs-governance / ecc:update-docs | Documentação contínua | Instalada | Média |
| google-calendar-automation | Calendário | Instalada | Baixa (automação, não UI) |
| replica-* (architect, backend, build…) | Clonagem de sites | Instalada | Baixa / incompatível (o prompt proíbe copiar produtos) |
| landing-page-*, SEO, marketing, Instagram | Marketing | Instalada | Baixa (fora do escopo agora) |
| Skill de rich text editor | Editor | Ausente (nenhuma confiável encontrada) | — usar docs do BlockNote/Tiptap |
| Skill de gamificação | Gamificação | Ausente | — regras ficam em FEATURES.md |
| Skill de Expo Router / EAS dedicada | Mobile build | Ausente (coberta em parte por vercel-react-native-skills) | Média |

## 2. Skills recomendadas por fase

| Fase | Skills |
|---|---|
| Todas | brainstorming (antes de cada módulo), writing-plans, test-driven-development, verification-before-completion, ponytail-review, architecture-decision-records |
| 1 — Fundação | supabase + supabase-postgres-best-practices (instalar), ecc:postgres-patterns, ecc:database-migrations, ecc:security-review, ecc:typescript-patterns, ecc:design-system, shadcn, tailwind-patterns, design-taste-frontend |
| 2 — Organização | vercel-react-best-practices, vercel-composition-patterns, microinteractions, ecc:react-testing |
| 3 — Conhecimento | frontend-design, ecc:accessibility (editor e teclado) |
| 4 — Evolução | dataviz, emil-design-eng (animações de XP/conquistas) |
| 5 — Financeiro | dataviz, ecc:security-review (dados sensíveis) |
| 6 — IA | claude-api, ecc:cost-aware-llm-pipeline, ecc:prompt-caching-strategy, ecc:security-review (injeção de prompt) |
| 7 — Colaboração | supabase (Realtime/RLS), ecc:security-review, privacy-by-design |
| 8 — Mobile/final | vercel-react-native-skills, ecc:e2e-testing, playwright-skill, deploy-to-vercel, ecc:deployment-patterns |

## 3. Instalação necessária (aguarda sua autorização)

| O que | Por quê | Comando |
|---|---|---|
| Skills oficiais da Supabase | Única lacuna de alta utilidade. RLS, Auth e Realtime são o núcleo de segurança do projeto. | `npx skills add supabase/agent-skills` |

Antes de usar, vou ler os `SKILL.md` delas. A procedência foi confirmada: repositório oficial `supabase/agent-skills`, licença MIT, atualizado em 2026-11-12. O próprio servidor MCP da Supabase recomenda essa instalação.

## 4. Redundâncias e conflitos

- **Gosto visual**: `design-taste-frontend`, `taste-skill`, `impeccable`, `ui-ux-pro-max` e `frontend-design` se sobrepõem. Decisão: `DESIGN_SYSTEM.md` é a fonte da verdade, `frontend-design` + `design-taste-frontend` servem de guia e as outras ficam só para revisão pontual.
- **React Native**: `vercel-react-native-skills` é a principal e `ecc:react-native-patterns` é a secundária.
- **E2E**: Playwright (web). Para o mobile, Maestro, que não tem skill e é configurado manualmente na Fase 8.
- **replica-***: incompatível com a regra "identidade própria". Não usar.

## 5. Dependências entre skills

`brainstorming` → `writing-plans` → `test-driven-development` → `verification-before-completion`. Esse é o ciclo de cada módulo.

`supabase` → `ecc:postgres-patterns` → `ecc:security-review`. Esse é o ciclo de cada migration com RLS.

## 6. Skills usadas nesta sessão

- superpowers:using-superpowers (bootstrap da sessão).
- Princípios do ponytail (relatório de omissões/riscos ao final).

Nenhuma skill de implementação foi usada: esta sessão foi só de análise.
