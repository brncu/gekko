# DATABASE — Gekko

Status: **modelo inicial proposto**. Postgres (Supabase). Migrations em `supabase/migrations`.

## 1. Convenções

- PK `id uuid default gen_random_uuid()`. Também `created_at` e `updated_at timestamptz` (trigger `set_updated_at`).
- `owner_id uuid not null references auth.users on delete cascade` em todo dado de domínio.
- `workspace_id uuid null references workspaces on delete cascade` só em tabelas **compartilháveis**.
- Soft delete (`deleted_at`) em tarefas, notas, projetos e eventos, para lixeira e para o "desfazer" da IA.
- Datas com horário em `timestamptz`. Datas sem hora (prazo de dia inteiro) em `date`. O fuso do usuário fica em `user_preferences.timezone`.
- Dinheiro em `bigint` (centavos) + `currency char(3) default 'BRL'`.
- Enums como `text` + `check`, que são mais fáceis de migrar que `create type`.
- **RLS habilitado em 100% das tabelas do schema `public`.** Um teste pgTAP falha se alguma tabela ficar sem RLS.

## 2. Tabelas

### Identidade
| Tabela | Campos principais | Visibilidade |
|---|---|---|
| `profiles` | id (=auth.users.id), display_name, avatar_path, username | O próprio usuário; colegas de espaço veem só nome/avatar (via view `workspace_member_profiles`) |
| `user_preferences` | user_id, theme, timezone, locale, week_start, dashboard_layout jsonb, ai_autonomy ('ask'/'auto_simple') | Só o dono |

### Espaços
| Tabela | Campos | Regras |
|---|---|---|
| `workspaces` | id, name, owner_id, icon, member_limit (default 10, check ≤ 10) | Membros leem; owner edita/exclui |
| `workspace_members` | workspace_id, user_id, role ('owner'/'member'), joined_at. PK composta | Membros leem; owner remove; membro pode sair |
| `workspace_invites` | id, workspace_id, email, token_hash, invited_by, status ('pending'/'accepted'/'revoked'/'expired'), expires_at | Owner cria/revoga; aceite só via RPC |
| `activity_log` | id, workspace_id, actor_id, entity_type, entity_id, action, payload jsonb | Membros leem; insert só por trigger |

**Invariante dos 10 membros.** A RPC `accept_invite` e a criação de convites rodam `select … from workspaces where id = $1 for update`. Depois contam `members + convites pendentes não expirados`. Se a soma for `>= member_limit`, retornam erro `WORKSPACE_FULL`. Um trigger `before insert` em `workspace_members` refaz a contagem como segunda barreira.

### Organização
| Tabela | Campos | Compartilhável |
|---|---|---|
| `projects` | title, description, status, color, goal_id?, due_date, archived_at | Sim |
| `tasks` | title, notes, status ('inbox'/'todo'/'doing'/'done'/'canceled'), priority 0-3, due_date, due_at, project_id?, parent_task_id?, assignee_id?, rrule?, completed_at, sort_order, area ('estudos'/'trabalho'/'academia'/… livre) | Sim |
| `task_occurrences` | task_id, occurrence_date, status, completed_at, override jsonb | Segue a tarefa |
| `routines` | title, rrule, time_of_day, duration_min, steps jsonb, area | Não (pessoal) |
| `routine_logs` | routine_id, date, completed_steps jsonb, completed_at | Não |
| `events` | title, description, starts_at, ends_at, all_day, rrule?, location, color | Sim |
| `event_exceptions` | event_id, original_start, is_cancelled, override jsonb | Segue o evento |
| `reminders` | owner_id, entity_type, entity_id, remind_at, sent_at, channel | Não |

**Recorrência (ADR-007).** A regra fica em `rrule`. As ocorrências são **expandidas em tempo de leitura** para a janela visível, em `packages/core`. Uma linha em `*_occurrences`/`*_exceptions` só é gravada quando a ocorrência ganha estado (concluída, editada ou cancelada).

### Conhecimento
| Tabela | Campos | Compartilhável |
|---|---|---|
| `notes` | title, content jsonb (ProseMirror), content_text (para busca), project_id?, pinned, search tsvector (generated) | Sim |
| `goals` | title, description, horizon ('semana'/'mes'/'trimestre'/'ano'/'vida'), target_date, status, progress_mode ('manual'/'tasks'/'metric'), target_value, current_value, parent_goal_id? | Sim (metas coletivas) |
| `goal_milestones` | goal_id, title, due_date, done_at | Segue a meta |
| `inbox_items` | owner_id, content, source ('quick'/'ai'/'share'), processed_at, converted_to_type, converted_to_id | Não |
| `attachments` | owner_id, workspace_id?, entity_type, entity_id, storage_path, mime, size | Segue a entidade |
| `tags` + `entity_tags` | name, color / tag_id, entity_type, entity_id | Por dono |

### Evolução
| Tabela | Campos | Compartilhável |
|---|---|---|
| `habits` | title, kind ('boolean'/'count'/'duration'), target_per_period, period ('day'/'week'), rrule?, color, archived_at | Não |
| `habit_logs` | habit_id, date, value, note. Unique(habit_id, date) | Não |
| `habit_challenges` | workspace_id, title, habit_template jsonb, starts_on, ends_on | Sim (espaço) |
| `challenge_participants` | challenge_id, user_id, habit_id (o hábito pessoal ligado) | Participante vê só **contagem/streak** dos outros, nunca as notas dos logs |
| `xp_events` | user_id, source_type, source_id, amount, reason, created_at. Unique(source_type, source_id, reason) | Só o dono. Insert **só por trigger/RPC** (sem policy de insert para `authenticated`) |
| `user_stats` | user_id, total_xp, level, current_streak, longest_streak | Só o dono (materializado por trigger) |
| `achievements` | code, title, description, icon, criteria jsonb (catálogo, leitura pública para autenticados) | — |
| `user_achievements` | user_id, achievement_code, unlocked_at | Só o dono |

### Financeiro (sem `workspace_id`, por design)
| Tabela | Campos |
|---|---|
| `fin_accounts` | name, kind ('corrente'/'poupanca'/'carteira'/'cartao'/'investimento'), currency, initial_balance_cents, archived_at |
| `fin_categories` | name, kind ('income'/'expense'), color, parent_id? |
| `fin_transactions` | account_id, category_id?, kind ('income'/'expense'/'transfer'), amount_cents (>0), occurred_on, description, transfer_pair_id?, rrule? |
| `fin_budgets` | category_id, period_month date, limit_cents |

O saldo é calculado por view (`fin_account_balances`), não guardado. Isso evita divergência.

### IA
| Tabela | Campos |
|---|---|
| `ai_conversations` | owner_id, title, created_at |
| `ai_messages` | conversation_id, role, content jsonb, tokens_in, tokens_out |
| `ai_actions` | owner_id, conversation_id, tool_name, args jsonb, risk, status ('pending'/'approved'/'rejected'/'executed'/'failed'/'undone'), result jsonb, error, executed_at |

### Sistema
| Tabela | Campos |
|---|---|
| `notifications` | user_id, type, title, body, entity_type, entity_id, read_at |
| `push_tokens` | user_id, token, platform, last_seen_at |
| `audit_log` | actor_id, action, entity_type, entity_id, meta jsonb (eventos sensíveis: convites, remoções, exclusões em massa) |

## 3. Funções e helpers de segurança

```sql
-- SECURITY DEFINER, search_path fixo, STABLE
is_workspace_member(ws uuid) returns boolean
is_workspace_owner(ws uuid) returns boolean
can_access(owner uuid, ws uuid) returns boolean
  -- owner = auth.uid() OR (ws is not null AND is_workspace_member(ws))
```

Padrão de policy em tabelas compartilháveis:

```sql
create policy sel on tasks for select to authenticated
  using (can_access(owner_id, workspace_id));
create policy ins on tasks for insert to authenticated
  with check (owner_id = auth.uid() and (workspace_id is null or is_workspace_member(workspace_id)));
create policy upd on tasks for update to authenticated
  using (can_access(owner_id, workspace_id))
  with check (can_access(owner_id, workspace_id));
create policy del on tasks for delete to authenticated
  using (owner_id = auth.uid() or is_workspace_owner(workspace_id));
```

Tabelas privadas (finanças, hábitos, IA etc.) usam `using (owner_id = auth.uid())` em todas as operações.

Tabelas filhas (`task_occurrences`, `goal_milestones`, `event_exceptions`) validam pela tabela pai via `exists (...)`.

**Consistência de FK entre espaços.** Um trigger garante que `tasks.project_id` aponte para um projeto do **mesmo** `workspace_id` (ou pessoal do mesmo dono). Sem isso, daria para vazar dados ligando um item a um projeto alheio.

## 4. RPCs (invariantes no banco)

| RPC | Função |
|---|---|
| `create_workspace(name)` | Cria o espaço e o owner em `workspace_members` |
| `invite_member(ws, email)` | Valida owner e limite, cria o convite e retorna o token (a Edge Function envia o e-mail) |
| `accept_invite(token)` | Valida e-mail, expiração e limite (com lock) e insere o membro |
| `remove_member(ws, user)` / `leave_workspace(ws)` | O owner não sai sem transferir a posse |
| `complete_task(id, occurrence_date?)` | Marca a tarefa como concluída e concede XP (idempotente) |
| `log_habit(habit_id, date, value)` | Upsert do log, recalcula o streak e concede XP |
| `search_all(q, limit)` | Busca global (SECURITY INVOKER) |
| `move_to_workspace(entity, id, ws)` | Compartilhamento explícito, registrado em `activity_log` |

## 5. Índices iniciais

- `(owner_id, workspace_id)` em todas as tabelas compartilháveis.
- `tasks (owner_id, status, due_date)`, `events (starts_at)`, `habit_logs (habit_id, date)`, `fin_transactions (owner_id, occurred_on)`.
- GIN em `notes.search` e trigram em `title` (tasks, notes, projects).
- `workspace_members (user_id)`, usado por `is_workspace_member`.

## 6. Ordem das migrations

1. `extensions` (pgcrypto, unaccent, pg_trgm, pg_cron)
2. `identity` (profiles, preferences, trigger de signup)
3. `workspaces` (workspaces, members, invites, helpers, RPCs, activity_log)
4. `organization` (projects, tasks, occurrences, routines, events, reminders)
5. `knowledge` (notes, goals, inbox, tags, attachments + bucket Storage com policies)
6. `evolution` (habits, xp, stats, achievements)
7. `finance`
8. `ai`
9. `system` (notifications, push_tokens, audit_log, search_all, cron)

Cada migration sai junto com os testes pgTAP da própria fase.
