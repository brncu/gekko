-- Tarefas: pessoais (só o dono) ou de um espaço (membros). Ninguém "rouba" tarefa de outro.
begin;
select plan(13);

select set_config('tests.a', tests.create_user('ana@gekko.test')::text, true);
select set_config('tests.b', tests.create_user('beto@gekko.test')::text, true);
select set_config('tests.c', tests.create_user('caio@gekko.test')::text, true);

-- A cria espaço com B
select tests.login(tests.id('a'));
select set_config('tests.ws', public.create_workspace('Casa')::text, true);
select set_config('tests.tok', public.invite_member(tests.id('ws'), 'beto@gekko.test'), true);
select tests.login(tests.id('b'));
select public.accept_invite(current_setting('tests.tok'));

-- A cria uma tarefa pessoal e uma do espaço (owner_id vem do login)
select tests.login(tests.id('a'));
insert into public.tasks (title) values ('pessoal da Ana');
insert into public.tasks (title, workspace_id) values ('mercado', tests.id('ws'));
select is((select count(*)::int from public.tasks), 2, 'A vê as 2 tarefas dela');
select is((select owner_id from public.tasks where title = 'pessoal da Ana'), tests.id('a'), 'owner_id preenchido pelo login');
select throws_ok(format($$insert into public.tasks (title, owner_id) values ('falsa', %L)$$, tests.id('b')), '42501', null, 'não cria tarefa em nome de outro');
select throws_ok($$insert into public.tasks (title) values ('')$$, '23514', null, 'título vazio é rejeitado');

-- B (colega)
select tests.login(tests.id('b'));
select is((select count(*)::int from public.tasks), 1, 'B vê só a tarefa do espaço');
update public.tasks set completed_at = now() where title = 'mercado';
update public.tasks set title = 'hack' where title = 'pessoal da Ana';
select throws_ok($$update public.tasks set owner_id = auth.uid() where title = 'mercado'$$, '42501', null, 'B não troca o dono');
select throws_ok($$update public.tasks set workspace_id = null where title = 'mercado'$$, '42501', null, 'B não torna a tarefa do espaço pessoal');
select throws_ok(format($$insert into public.tasks (title, workspace_id) values ('x', %L)$$, gen_random_uuid()), '42501', null, 'não cria tarefa em espaço alheio');

-- C (estranho)
select tests.login(tests.id('c'));
select is((select count(*)::int from public.tasks), 0, 'C não vê nada');
delete from public.tasks;

reset role;
select isnt((select completed_at from public.tasks where title = 'mercado'), null, 'B concluiu a tarefa do espaço');
select is((select workspace_id from public.tasks where title = 'mercado'), tests.id('ws'), 'B não tornou a tarefa do espaço pessoal');
select is((select count(*)::int from public.tasks where title = 'pessoal da Ana'), 1, 'B não editou e C não apagou a tarefa pessoal');

set local role anon;
select is((select count(*)::int from public.tasks), 0, 'anon não vê tarefas');

select * from finish();
rollback;
