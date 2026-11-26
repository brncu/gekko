# FEATURES — Gekko

> ⚠️ **O PRD completo citado no prompt mestre não foi encontrado** (busca em Desktop, Documents e D:\Workspaces). Este documento foi reconstruído a partir do prompt mestre. Quando o PRD for fornecido, ele deve ser salvo em `docs/PRD.md` e este arquivo reconciliado com ele.

Cada módulo precisa de: UI, backend (tabelas/RPC), validação Zod, estados de loading/erro/vazio e testes. Escopo do MVP = **P0**.

## 1. Dashboard personalizável — Fase 2
- P0: tela "Hoje" com tarefas do dia/atrasadas, eventos do dia, rotinas do dia e hábitos pendentes.
- P1: widgets reordenáveis (layout salvo em `user_preferences.dashboard_layout`): metas, XP/nível, resumo financeiro do mês, espaço compartilhado.
- Fora do escopo: widgets de terceiros.

## 2. Tarefas — Fase 2
- P0: CRUD, subtarefas (1 nível), prioridade, data/hora, projeto, área, conclusão com XP, recorrência (RRULE), visões Hoje / Próximos / Atrasadas / Por projeto.
- P0: entrada rápida com linguagem natural simples ("amanhã 18h #trabalho !alta"), com parser em `core` e testes.
- P1: arrastar entre status (kanban por projeto), responsável (em espaço compartilhado).

## 3. Rotinas recorrentes — Fase 2
- P0: rotina = sequência de passos com horário e recorrência (ex.: "Manhã: água, alongar, revisar agenda"). Execução diária com checklist e registro em `routine_logs`.
- P1: duração estimada e bloco no calendário.

## 4. Calendário — Fase 2
- P0: visões dia / semana / mês; eventos com recorrência e exceções; tarefas com hora aparecem no calendário; criar arrastando (web).
- P1: calendário do espaço compartilhado sobreposto ao pessoal (camadas liga/desliga).
- Fora do escopo do MVP: sincronização com Google Calendar (avaliar depois).

## 5. Anotações — Fase 3
- P0: editor em blocos (títulos, listas, checklists, código, citação, imagem), notas fixadas, vínculo a projeto, busca de texto.
- P1: links entre notas (`[[`), templates.

## 6. Projetos — Fase 3
- P0: projeto com descrição, status, prazo, tarefas, notas e progresso (% de tarefas concluídas).
- P1: vínculo com meta.

## 7. Metas e planejamento futuro — Fase 3
- P0: metas por horizonte (semana → vida), marcos, progresso manual / por tarefas / por métrica, metas-filhas.
- P1: revisão semanal guiada ("o que avançou, o que travou, próximos passos").

## 8. Caixa de entrada universal — Fase 3
- P0: captura rápida de qualquer lugar (atalho/botão). Processar item → converter em tarefa / nota / evento / meta, ou descartar.
- P1: a IA sugere a conversão.

## 9. Habit Tracker — Fase 4
- P0: hábitos sim/não, contagem e duração; meta diária/semanal; streak atual e recorde; heatmap anual.
- P1: desafios de hábito no espaço compartilhado (progresso agregado visível aos participantes).

## 10. Gamificação — Fase 4
- P0: XP por ações (concluir tarefa, registrar hábito, completar rotina, fechar marco de meta). Curva de nível em `core` (ex.: `xp_para_nivel(n) = 100 * n^1.5`), com testes. Catálogo inicial de ~15 conquistas.
- Antiabuso: XP idempotente por fonte; desmarcar uma tarefa estorna o XP; teto diário de XP por tipo de ação.
- Fora do escopo: ranking público. No espaço compartilhado, só em desafios e com opt-in.

## 11. Financeiro manual — Fase 5
- P0: contas, categorias, receitas/despesas/transferências, saldo por conta, extrato com filtros, orçamento mensal por categoria, relatório mensal (gráficos por categoria e evolução).
- P1: lançamentos recorrentes, importação CSV.
- **Sempre privado.** Nunca aparece em espaços compartilhados.

## 12. Assistente de IA — Fase 6
- P0: chat com streaming; histórico de conversas; tools:
  - read: `list_tasks`, `get_agenda(range)`, `search(q)`, `get_goal_progress`, `get_habit_stats`, `get_finance_summary(month)`
  - write: `create_task`, `update_task`, `complete_task`, `create_event`, `create_note`, `create_goal`, `add_to_inbox`, `plan_day` (propõe blocos, aplicados após aceite)
  - sensitive: `delete_*`, `create_transaction`, qualquer escrita com `workspace_id`, operações em massa
- P0: cartão de confirmação para ações pendentes; "desfazer" para writes; tela de histórico de ações.
- P1: relatório semanal de produtividade gerado sob demanda.

## 13. Busca global — Fase 3
- P0: ⌘K / busca no mobile em tarefas, notas, projetos, metas e eventos, com resultados agrupados e navegação por teclado.

## 14. Notificações — Fases 2 (in-app) e 8 (push)
- P0: lembretes de tarefa/evento, convites, atividade em espaço compartilhado, conquista desbloqueada. Central de notificações com lidas/não lidas.
- Push via Expo na Fase 8.

## 15. Espaços compartilhados — Fase 1 (base) e Fase 7 (completo)
- Fase 1: criar espaço, convidar por e-mail, aceitar, remover, sair, limite de 10 (backend).
- Fase 7: tarefas, projetos, eventos, notas e metas coletivas no espaço; desafios de hábito; feed de atividades; Realtime.

## 16. Configurações — Fase 1 (base), contínuo
- P0: perfil (nome, avatar), tema (Dark/Light/Sistema), accent, fuso horário, início da semana, autonomia da IA, notificações.
- P1: exportar dados, excluir conta.

## Critérios gerais de aceite de um módulo
1. Fluxo principal funciona em web (e mobile a partir da Fase 8, ou antes se priorizado).
2. Dados persistidos no Supabase, com RLS testado.
3. Estados de loading, vazio e erro implementados.
4. Testes unitários + pgTAP + E2E principal verdes.
5. PROGRESS.md atualizado.
