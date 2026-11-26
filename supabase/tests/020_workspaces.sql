-- Espaços compartilhados (versão simples): dono A, membro B, estranho C, convite por token, limite de 10.
begin;
select plan(18);

select set_config('tests.a', tests.create_user('ana@gekko.test')::text, true);
select set_config('tests.b', tests.create_user('beto@gekko.test')::text, true);
select set_config('tests.c', tests.create_user('caio@gekko.test')::text, true);

-- A cria e convida B
select tests.login(tests.id('a'));
select set_config('tests.ws', public.create_workspace('Amigos')::text, true);
select is((select role from public.workspace_members where workspace_id = tests.id('ws') and user_id = tests.id('a')), 'owner', 'criador vira owner');
select set_config('tests.tok', public.invite_member(tests.id('ws'), ' Beto@Gekko.TEST '), true);
select is((select email from public.workspace_invites where workspace_id = tests.id('ws')), 'beto@gekko.test', 'e-mail normalizado');
select throws_ok($$select public.invite_member(tests.id('ws'), 'ana@gekko.test')$$, 'P0001', 'ALREADY_MEMBER', 'não convida membro');

-- C não pode usar o convite de B
select tests.login(tests.id('c'));
select throws_ok($$select public.accept_invite(current_setting('tests.tok'))$$, 'P0001', 'INVITE_EMAIL_MISMATCH', 'convite só vale para o e-mail convidado');

-- B aceita
select tests.login(tests.id('b'));
select is(public.accept_invite(current_setting('tests.tok')), tests.id('ws'), 'B aceita');
select throws_ok($$select public.accept_invite(current_setting('tests.tok'))$$, 'P0001', 'INVITE_INVALID', 'token não reutiliza');
select is((select count(*)::int from public.workspace_members where workspace_id = tests.id('ws')), 2, 'B vê os 2 membros');
select is((select count(*)::int from public.profiles where id = tests.id('a')), 1, 'B vê perfil de A');
select is((select count(*)::int from public.workspace_invites), 0, 'membro não vê convites');
select throws_ok($$select public.invite_member(tests.id('ws'), 'x@gekko.test')$$, 'P0001', 'NOT_OWNER', 'membro não convida');
select throws_ok($$insert into public.workspace_members (workspace_id, user_id) values (tests.id('ws'), tests.id('c'))$$, '42501', null, 'insert direto bloqueado');

-- C estranho
select tests.login(tests.id('c'));
select is((select count(*)::int from public.workspaces), 0, 'C não vê o espaço');
select is((select count(*)::int from public.profiles where id = tests.id('a')), 0, 'C não vê perfil de A');

-- remoção
select tests.login(tests.id('a'));
select throws_ok($$select public.leave_workspace(tests.id('ws'))$$, 'P0001', 'OWNER_CANNOT_LEAVE', 'owner não sai');
select lives_ok($$select public.remove_member(tests.id('ws'), tests.id('b'))$$, 'owner remove B');
select tests.login(tests.id('b'));
select is((select count(*)::int from public.workspaces), 0, 'B removido perde acesso');

-- limite de 10 (membros + convites pendentes)
select tests.login(tests.id('a'));
select set_config('tests.ws2', public.create_workspace('Cheio')::text, true);
reset role;
do $$ begin
  for i in 1..9 loop
    insert into public.workspace_members (workspace_id, user_id) values (tests.id('ws2'), tests.create_user('m' || i || '@gekko.test'));
  end loop;
end $$;
select tests.login(tests.id('a'));
select throws_ok($$select public.invite_member(tests.id('ws2'), 'extra@gekko.test')$$, 'P0001', 'WORKSPACE_FULL', '10 membros = cheio');

-- anônimo
reset role;
set local role anon;
select throws_ok($$select public.create_workspace('x')$$, '42501', null, 'anon não executa RPC');

select * from finish();
rollback;
