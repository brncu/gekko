-- Espaços compartilhados (simples): owner + membros, convite por token, máx. 10 pessoas.
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  owner_id uuid not null references auth.users on delete cascade,
  member_limit smallint not null default 10 check (member_limit between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index workspace_members_user_idx on public.workspace_members (user_id);

create table public.workspace_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  email text not null,
  token_hash bytea not null unique,
  invited_by uuid not null references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now()
);
create index workspace_invites_ws_idx on public.workspace_invites (workspace_id);

create trigger set_updated_at before update on public.workspaces
  for each row execute function private.set_updated_at();

-- ── Helpers (security definer: leem membros sem cair no próprio RLS) ──────────
create or replace function private.is_workspace_member(p_ws uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_members
                  where workspace_id = p_ws and user_id = (select auth.uid()));
$$;

create or replace function private.shares_workspace(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_members me
                   join public.workspace_members them on them.workspace_id = me.workspace_id
                  where me.user_id = (select auth.uid()) and them.user_id = p_user);
$$;

-- ── RLS ───────────────────────────────────────────────────────────────────────
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invites enable row level security;

create policy ws_select on public.workspaces for select to authenticated
  using (private.is_workspace_member(id));
create policy ws_update on public.workspaces for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy ws_delete on public.workspaces for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy members_select on public.workspace_members for select to authenticated
  using (private.is_workspace_member(workspace_id));

create policy invites_select on public.workspace_invites for select to authenticated
  using (exists (select 1 from public.workspaces w
                  where w.id = workspace_id and w.owner_id = (select auth.uid())));

-- Colegas de espaço veem nome/avatar uns dos outros.
drop policy profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_workspace(id));

-- ── Limite de membros: 2ª barreira, vale até para inserts fora das RPCs ──────
create or replace function private.enforce_member_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_limit smallint;
begin
  select member_limit into v_limit from public.workspaces where id = new.workspace_id for update;
  if (select count(*) from public.workspace_members where workspace_id = new.workspace_id) >= v_limit then
    raise exception 'WORKSPACE_FULL';
  end if;
  return new;
end $$;

create trigger enforce_member_limit before insert on public.workspace_members
  for each row execute function private.enforce_member_limit();

-- ── RPCs ─────────────────────────────────────────────────────────────────────
create or replace function public.create_workspace(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id uuid;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  insert into public.workspaces (name, owner_id) values (trim(p_name), v_uid) returning id into v_id;
  insert into public.workspace_members (workspace_id, user_id, role) values (v_id, v_uid, 'owner');
  return v_id;
end $$;

-- Devolve o token em texto (mostrado/enviado uma vez); no banco fica só o hash.
create or replace function public.invite_member(p_workspace uuid, p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(trim(p_email));
  v_limit smallint;
  v_token text;
begin
  select member_limit into v_limit from public.workspaces
   where id = p_workspace and owner_id = v_uid for update;
  if not found then raise exception 'NOT_OWNER'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'INVALID_EMAIL'; end if;
  if exists (select 1 from public.workspace_members m join auth.users u on u.id = m.user_id
              where m.workspace_id = p_workspace and lower(u.email) = v_email) then
    raise exception 'ALREADY_MEMBER';
  end if;
  update public.workspace_invites set status = 'revoked'
   where workspace_id = p_workspace and email = v_email and status = 'pending';
  if (select count(*) from public.workspace_members where workspace_id = p_workspace)
     + (select count(*) from public.workspace_invites
         where workspace_id = p_workspace and status = 'pending' and expires_at > now()) >= v_limit then
    raise exception 'WORKSPACE_FULL';
  end if;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.workspace_invites (workspace_id, email, token_hash, invited_by)
  values (p_workspace, v_email, extensions.digest(v_token, 'sha256'), v_uid);
  return v_token;
end $$;

create or replace function public.accept_invite(p_token text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_inv public.workspace_invites%rowtype;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into v_inv from public.workspace_invites
   where token_hash = extensions.digest(coalesce(p_token, ''), 'sha256')
     and status = 'pending' and expires_at > now()
   for update;
  if not found then raise exception 'INVITE_INVALID'; end if;
  if (select lower(email) from auth.users where id = v_uid) is distinct from v_inv.email then
    raise exception 'INVITE_EMAIL_MISMATCH';
  end if;
  insert into public.workspace_members (workspace_id, user_id)
  values (v_inv.workspace_id, v_uid) on conflict do nothing;  -- trigger barra se cheio
  update public.workspace_invites set status = 'accepted' where id = v_inv.id;
  return v_inv.workspace_id;
end $$;

create or replace function public.remove_member(p_workspace uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.workspaces where id = p_workspace and owner_id = auth.uid()) then
    raise exception 'NOT_OWNER';
  end if;
  if p_user = auth.uid() then raise exception 'CANNOT_REMOVE_OWNER'; end if;
  delete from public.workspace_members where workspace_id = p_workspace and user_id = p_user;
end $$;

create or replace function public.leave_workspace(p_workspace uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.workspaces where id = p_workspace and owner_id = auth.uid()) then
    raise exception 'OWNER_CANNOT_LEAVE';
  end if;
  delete from public.workspace_members where workspace_id = p_workspace and user_id = auth.uid();
end $$;

-- Só usuários logados chamam as RPCs.
revoke execute on function public.create_workspace(text), public.invite_member(uuid, text),
  public.accept_invite(text), public.remove_member(uuid, uuid), public.leave_workspace(uuid)
  from public, anon;
grant execute on function public.create_workspace(text), public.invite_member(uuid, text),
  public.accept_invite(text), public.remove_member(uuid, uuid), public.leave_workspace(uuid)
  to authenticated;
