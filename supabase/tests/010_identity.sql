-- Identidade: trigger de signup + RLS de profiles e user_preferences.
begin;
select plan(12);

select set_config('tests.a', tests.create_user('ana@gekko.test')::text, true);
select set_config('tests.b', tests.create_user('beto@gekko.test')::text, true);

-- signup
select is((select display_name from public.profiles where id = tests.id('a')), 'ana', 'signup cria profile com display_name');
select is((select theme from public.user_preferences where user_id = tests.id('a')), 'system', 'signup cria preferências padrão');
select is((select timezone from public.user_preferences where user_id = tests.id('a')), 'America/Sao_Paulo', 'fuso padrão São Paulo');

-- A logado
select tests.login(tests.id('a'));
select is((select count(*)::int from public.profiles), 1, 'A só vê o próprio perfil');
select is((select count(*)::int from public.user_preferences), 1, 'A só vê as próprias preferências');
update public.profiles set display_name = 'Ana' where id = tests.id('a');
update public.profiles set display_name = 'hack' where id = tests.id('b');
update public.user_preferences set theme = 'dark' where user_id = tests.id('b');
select throws_ok($$insert into public.profiles (id) values (gen_random_uuid())$$, '42501', null, 'A não cria perfis');
-- sem policy de delete o RLS filtra tudo: não dá erro, só não apaga (conferido abaixo)
select lives_ok($$delete from public.user_preferences$$, 'delete de A roda sem efeito');

reset role;
select is((select display_name from public.profiles where id = tests.id('a')), 'Ana', 'A editou o próprio perfil');
select is((select display_name from public.profiles where id = tests.id('b')), 'beto', 'A não editou o perfil de B');
select is((select theme from public.user_preferences where user_id = tests.id('b')), 'system', 'A não editou preferências de B');
select is((select count(*)::int from public.user_preferences where user_id in (tests.id('a'), tests.id('b'))), 2, 'delete de A não apagou nada');

-- anônimo
set local role anon;
select is((select count(*)::int from public.profiles), 0, 'anon não vê perfis');

select * from finish();
rollback;
