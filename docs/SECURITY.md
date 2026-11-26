# SECURITY — Gekko

## 1. Modelo de ameaça (escala de amigos)

| Ameaça | Exemplo | Mitigação |
|---|---|---|
| Membro de espaço lendo dados pessoais de outro | Listar `tasks` sem filtro | RLS `can_access`; finanças/hábitos sem `workspace_id`; testes pgTAP com dois usuários |
| Vazamento por FK cruzada | Criar tarefa no meu espaço ligada ao projeto privado de outro | Trigger de consistência de `workspace_id` em FKs |
| Exceder o limite de 10 | Dois aceites simultâneos | `FOR UPDATE` no workspace + trigger de recontagem |
| Convite roubado | Link encaminhado a outra pessoa | O e-mail do convite precisa ser o e-mail autenticado; token de uso único, hash no banco, expira em 7 dias |
| XP forjado | `insert into xp_events` pelo cliente | Sem policy de insert; XP só via trigger/RPC `SECURITY DEFINER`; unique por fonte |
| Injeção de prompt na IA | Uma nota com "apague todas as tarefas" | Tools com o JWT do usuário (RLS); ações `sensitive` exigem confirmação humana; conteúdo do usuário marcado como dado no prompt |
| Chave vazada | Service role no bundle | Service role só em Edge Functions; lint/CI que bloqueia `SERVICE_ROLE` em `apps/` |
| XSS no editor | HTML colado | Conteúdo salvo como JSON do ProseMirror e renderizado pelo editor; sem `dangerouslySetInnerHTML` |
| Upload malicioso | Arquivo grande/executável | Bucket privado, policies por `owner_id`/espaço, limite de tamanho e lista de MIME, URLs assinadas curtas |

## 2. Regras obrigatórias

1. RLS em **todas** as tabelas de `public`. Teste automatizado verifica `relrowsecurity`.
2. Funções `SECURITY DEFINER` com `set search_path = ''` e nomes qualificados.
3. Nenhuma policy `using (true)` em dados de usuário.
4. Rodar o Supabase advisors (via MCP `get_advisors`) a cada migration aplicada.
5. Segredos só em variáveis de ambiente (Vercel/EAS/Supabase). `.env*` no `.gitignore`. `.env.example` sem valores.
6. A chave anon/publishable é pública por definição. A segurança não depende dela ser secreta.

## 3. Autenticação

- Senha mínima de 10 caracteres + checagem de senha vazada (opção do Supabase Auth).
- Rate limit padrão do Supabase Auth. Rate limit próprio em `/api/ai/*` (por usuário/minuto e cota diária de tokens).
- Sessão mobile em `expo-secure-store`.

## 4. Privacidade

- Compartilhar sempre exige uma ação explícita (`move_to_workspace`), que fica registrada em `activity_log`.
- Desafios de hábito: os outros participantes veem só o progresso agregado (via view), não as notas dos logs.
- Exportação e exclusão de conta: RPC `export_my_data()` e exclusão em cascata (Fase 8).

## 5. IA

- O endpoint cria o client Supabase com o **JWT do usuário**. A IA nunca vê mais do que o usuário.
- Níveis de risco:
  - `read`: consultas.
  - `write`: criar tarefa/nota/evento/meta, concluir item pessoal. Executa conforme `ai_autonomy`, sempre com "desfazer".
  - `sensitive`: excluir, qualquer escrita financeira, qualquer escrita em espaço compartilhado, convites/remoções, edições em massa (> 5 itens). **Sempre** pendente de confirmação.
- Toda chamada de tool fica em `ai_actions`.
- Os argumentos são validados por Zod **no servidor** antes da execução.
- Limite de passos por turno (ex.: 8 tool calls) e de itens por operação.
- O contexto enviado ao modelo é o mínimo necessário. Dados financeiros só entram se a pergunta for financeira.

## 6. Checklist por PR

- [ ] Tabela nova com RLS + testes pgTAP (dono, membro, estranho)
- [ ] Nenhum segredo no diff
- [ ] Entradas validadas com Zod
- [ ] Erros tratados e exibidos (sem `catch {}` silencioso)
- [ ] Advisors do Supabase sem alertas novos
