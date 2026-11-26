-- Regra de SECURITY.md §2.1: toda tabela de public tem RLS ligado.
begin;
select plan(1);

select is(
  (select array_agg(c.relname::text order by c.relname)
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  null,
  'nenhuma tabela de public sem RLS'
);

select * from finish();
rollback;
