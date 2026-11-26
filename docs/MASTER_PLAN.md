# MASTER PLAN — Gekko

> Documento central. Leia este arquivo, `PROGRESS.md` e `NEXT_SESSION.md` antes de qualquer alteração.

**Fase atual:** 1 — Fundação (em andamento desde 2026-11-26: scaffold ✅, banco/auth ⏳)
**Concluída:** 0 — Análise e planejamento

## Documentos
| Doc | Conteúdo |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Stack, pastas, auth, sync, IA, ADRs |
| [DATABASE.md](DATABASE.md) | Tabelas, RLS, RPCs, ordem das migrations |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Tokens, tipografia, motion, componentes |
| [FEATURES.md](FEATURES.md) | 16 módulos com P0/P1 e critérios |
| [SECURITY.md](SECURITY.md) | Ameaças, regras, IA |
| [TESTING.md](TESTING.md) | Estratégia e ferramentas de teste |
| [SKILLS_AUDIT.md](SKILLS_AUDIT.md) | Skills por fase |
| [PROGRESS.md](PROGRESS.md) | Estado vivo |
| [NEXT_SESSION.md](../NEXT_SESSION.md) | Ponto de retomada |

## Pré-requisitos (antes da Fase 1)
| # | Item | Responsável | Status |
|---|---|---|---|
| P1 | Aprovar arquitetura (ADRs 001–008) | Usuário | ⏳ |
| P2 | Fornecer o PRD completo (`docs/PRD.md`) | Usuário | ⏳ |
| P3 | pnpm 12.23 via corepack (instalado só no usuário) | — | ✅ 2026-11-26 |
| P4 | Supabase CLI 3.4.0 como devDependency | — | ✅ 2026-11-26 |
| P5 | Docker Desktop local (WSL2): instalado e Supabase local rodando | — | ✅ 2026-11-26 |
| P6 | Instalar as skills `supabase/agent-skills` | Usuário autoriza | ⏳ |
| P7 | Conta Expo (EAS) e chave da API Anthropic, só a partir das Fases 6 e 8 | Usuário | ⏳ |
| P8 | `git init` ✅ (main, sem commits); repositório GitHub privado ⏳ | Usuário autoriza o remoto | ⏳ |

## Fases

Complexidade: S (≤1 sessão), M (2–3), L (4–6), XL (6+). As sessões são de trabalho com Claude e servem como estimativa relativa, não como prazo.

| Fase | Entregas | Depende de | Complexidade | Critério de conclusão |
|---|---|---|---|---|
| **1 Fundação** | Monorepo (turbo, pnpm, tsconfig, lint); `packages/tokens` + componentes base web; Supabase (migrations 1–3); Auth web (signup/login/magic link/logout); perfil + preferências + tema; espaços (criar/convidar/aceitar/remover/limite 10); CI básico | P1–P5 | L | pgTAP de RLS e limite verdes; E2E de signup → criar espaço → convidar → aceitar |
| **2 Organização** | Tarefas (com recorrência e entrada rápida), Rotinas, Calendário, Dashboard "Hoje", notificações in-app + lembretes (pg_cron) | 1 | XL | Fluxos de FEATURES §1–4 com testes; expansão de RRULE testada com fusos |
| **3 Conhecimento** | Notas (BlockNote), Projetos, Metas, Caixa de entrada, Busca global, Storage/anexos | 2 | L | Busca respeita RLS (teste); converter item da inbox em tarefa/nota |
| **4 Evolução** | Hábitos, XP, níveis, conquistas, estatísticas/heatmap | 2 (XP de tarefas), 3 (marcos) | M | XP idempotente e estornável testado; streak correto entre fusos |
| **5 Financeiro** | Contas, categorias, transações, transferências, orçamentos, relatórios | 1 | M | Saldo = view, testado; isolamento total (teste com membro do espaço) |
| **6 IA** | Chat streaming, tools read/write/sensitive, confirmação, desfazer, histórico, limites de custo | 2–5 (tools precisam dos módulos) | L | Testes de política: sensitive nunca executa sem aprovação; IA não lê dados de outro usuário (teste com JWT de B) |
| **7 Colaboração** | Itens compartilhados em todos os módulos aplicáveis, feed de atividade, desafios de hábito, Realtime | 1, 2, 3, 4 | M | Testes A/B/C por tabela compartilhável; E2E de tarefa compartilhada com dois navegadores |
| **8 Mobile e finalização** | App Expo (paridade dos P0), push, offline de leitura, Maestro, otimização, EAS builds (Android APK/AAB, iOS TestFlight), deploy de produção | 1–7 | XL | Builds instaláveis; E2E mobile verdes; Lighthouse ≥ 90 na web |

**Observação sobre o mobile:** o prompt coloca o mobile na Fase 8. Recomendação: criar o esqueleto Expo (login + Hoje) **já na Fase 2**, para validar cedo que `packages/core` e `packages/data` funcionam nas duas plataformas. Adiar tudo para o fim é o maior risco de retrabalho.

## Ordem dentro de cada fase
1. `brainstorming` do módulo → confirmar escopo P0.
2. Migration + testes pgTAP (falhando) → implementar → verdes.
3. Regras em `core` com TDD.
4. `data` (queries/hooks).
5. UI com estados de loading/vazio/erro.
6. E2E do fluxo principal.
7. `ponytail-review` + `ecc:security-review`.
8. Atualizar PROGRESS.md, MASTER_PLAN.md e NEXT_SESSION.md.

## Riscos técnicos
| Risco | Impacto | Mitigação |
|---|---|---|
| Recorrência + fusos (RRULE, horário de verão, "fim do mês") | Alto | Lógica única em `core`, testes de propriedade, armazenar o fuso do evento |
| Editor no mobile (BlockNote é só web) | Alto | Formato JSON do ProseMirror comum; 10tap-editor (Tiptap em WebView) no mobile; aceitar um subconjunto de blocos no mobile |
| Regras de RLS complexas → bugs de vazamento ou lentidão | Alto | Helpers `SECURITY DEFINER` indexados, matriz de testes A/B/C, advisors |
| Ausência de Docker no Windows 10 Home | Médio | Docker Desktop + WSL2, ou banco de dev na nuvem |
| iOS sem Mac | Médio | EAS Build e Submit na nuvem; conta Apple Developer (paga) só na distribuição |
| Custo/abuso da IA | Médio | Cotas por usuário, Haiku para tarefas simples, prompt caching, contexto mínimo |
| Injeção de prompt via conteúdo do usuário | Médio | JWT do usuário + confirmação de sensitive + limites |
| Escopo grande (16 módulos) | Alto | P0 estrito por fase; P1 só depois da Fase 8 |
| PRD ausente → divergência de requisitos | Médio | Reconciliar FEATURES.md quando o PRD chegar |

## Dependências externas
Supabase (free tier serve para 10 usuários), Vercel (Hobby), Anthropic API (paga por uso), Expo/EAS (free tier com fila), Apple Developer (US$ 99/ano, só para iOS na App Store/TestFlight), Google Play Console (US$ 25 uma vez), provedor de e-mail transacional para convites (o SMTP do Supabase tem limite baixo; ex.: Resend).

## Referências open-source consultadas (só como inspiração, sem copiar)
| Repo | Licença | Uso |
|---|---|---|
| ueberdosis/tiptap, TypeCellOS/BlockNote | MIT / MPL+ | Editor |
| schedule-x/schedule-x | MIT | Calendário web |
| actualbudget/actual | MIT | Modelagem de finanças pessoais (contas, transferências, orçamentos) |
| HabitRPG/habitica | GPL/— | Ideias de gamificação (nada de código) |
| makeplane/plane | AGPL-3.0 | Ideias de UX de projetos/tarefas (nada de código: licença AGPL) |
| vercel/ai | Apache-2.0 | Tool calling e streaming |
| byCedric/expo-monorepo-example | MIT | Estrutura do monorepo Expo + pnpm |
| supabase/agent-skills | MIT | Skills de Supabase/RLS |
| powersync-ja/powersync-js | Apache-2.0 | Opção futura de offline-first |
