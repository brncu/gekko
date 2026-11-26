-- Helpers de teste. Ficam só no banco local/CI (fora do schema exposto pela API)
-- e são recriados a cada `supabase test db`. Rodam como postgres.
create extension if not exists pgtap with schema extensions;
create schema if not exists tests;
grant usage on schema tests to authenticated, anon;

-- Cria um usuário em auth.users (dispara o trigger de signup) e devolve o id.
create or replace function tests.create_user(p_email text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, email, aud, role, raw_user_meta_data, created_at, updated_at)
  values (v_id, '00000000-0000-0000-0000-000000000000', lower(p_email), 'authenticated', 'authenticated',
          jsonb_build_object('display_name', split_part(p_email, '@', 1)), now(), now());
  return v_id;
end $$;

-- Passa a agir como o usuário (role authenticated + JWT com sub). Vale até o fim da transação.
create or replace function tests.login(p_user uuid)
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- Lê um uuid guardado com set_config('tests.<nome>', ...).
create or replace function tests.id(p_name text)
returns uuid language sql stable as $$ select current_setting('tests.' || p_name)::uuid $$;

grant execute on function tests.login(uuid), tests.id(text) to authenticated, anon;

begin;
select plan(1);
select pass('helpers de teste prontos');
select * from finish();
rollback;
