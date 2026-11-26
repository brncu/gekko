-- Tarefas (versão simples): título, data opcional, concluída ou não.
-- workspace_id nulo = pessoal (só o dono). Preenchido = do espaço (todos os membros).
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  workspace_id uuid references public.workspaces on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  due_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_owner_idx on public.tasks (owner_id, completed_at, due_date);
create index tasks_workspace_idx on public.tasks (workspace_id) where workspace_id is not null;

create trigger set_updated_at before update on public.tasks
  for each row execute function private.set_updated_at();

alter table public.tasks enable row level security;

-- Quem pode ver/editar/apagar: o dono (se pessoal) ou membros (se do espaço).
create policy tasks_select on public.tasks for select to authenticated
  using ((workspace_id is null and owner_id = (select auth.uid()))
         or (workspace_id is not null and private.is_workspace_member(workspace_id)));

create policy tasks_insert on public.tasks for insert to authenticated
  with check (owner_id = (select auth.uid())
              and (workspace_id is null or private.is_workspace_member(workspace_id)));

create policy tasks_update on public.tasks for update to authenticated
  using ((workspace_id is null and owner_id = (select auth.uid()))
         or (workspace_id is not null and private.is_workspace_member(workspace_id)))
  with check ((workspace_id is null and owner_id = (select auth.uid()))
              or (workspace_id is not null and private.is_workspace_member(workspace_id)));

create policy tasks_delete on public.tasks for delete to authenticated
  using ((workspace_id is null and owner_id = (select auth.uid()))
         or (workspace_id is not null and private.is_workspace_member(workspace_id)));

-- O dono nunca muda: só estas colunas podem ser editadas.
revoke update on public.tasks from authenticated, anon;
grant update (title, due_date, completed_at, workspace_id) on public.tasks to authenticated;
