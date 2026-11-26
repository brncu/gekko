# ARCHITECTURE — Gekko

Status: **proposta (aguardando aprovação)**. Data: 2026-11-25.

## 1. Princípios

1. **A segurança vive no banco.** Toda regra de acesso é RLS no Postgres. A UI e a API nunca são a única barreira.
2. **Uma regra de negócio, um lugar.** Schemas Zod e funções puras em `packages/core`, usados por web, mobile e IA.
3. **Invariantes críticos no Postgres.** Limite de 10 membros, XP, saldo financeiro e aceite de convite ficam em funções SQL/triggers, nunca só no cliente.
4. **Online-first com cache.** Sem offline-first completo no MVP (ver ADR-004).
5. **Escala de amigos.** Até 10 pessoas por espaço. Sem multi-tenant corporativo, SSO, billing ou papéis complexos.

## 2. Visão geral

```
┌──────────────┐   ┌──────────────┐
│  apps/web    │   │ apps/mobile  │
│ Next.js (RSC)│   │ Expo Router  │
└──────┬───────┘   └──────┬───────┘
       │  supabase-js (JWT do usuário)      ┌─────────────────────┐
       ├────────────────────────────────────►  Supabase           │
       │                                    │  Postgres + RLS     │
       │  POST /api/ai/* (JWT do usuário)   │  Auth · Storage     │
       ▼                                    │  Realtime · pg_cron │
┌──────────────────────┐  cliente com JWT   │  Edge Functions     │
│ Route Handlers (web) │───────────────────►│  (e-mail, push)     │
│ Agente IA + tools    │                    └─────────────────────┘
└──────────┬───────────┘
           ▼
      API do Claude (tool calling)
```

## 3. Stack (aceita como proposta no prompt, com ajustes justificados)

| Camada | Escolha | Observação |
|---|---|---|
| Monorepo | **pnpm workspaces + Turborepo** | pnpm via `corepack enable`. Exemplo de referência: byCedric/expo-monorepo-example (MIT). |
| Web | Next.js (App Router) + React + TS strict | Hospedado na Vercel |
| Mobile | Expo (SDK atual, `expo` 58 detectado via npx) + Expo Router | Builds iOS via **EAS na nuvem** (não há Mac) |
| UI web | Tailwind + shadcn/ui (Radix) | Componentes copiados para o repo e personalizados |
| UI mobile | NativeWind + componentes próprios | Mesmos **tokens**. Componentes separados por plataforma (ver ADR-003). |
| Estado de servidor | TanStack Query (web e mobile) | Cache, otimismo, persistência no mobile |
| Validação | Zod | Compartilhado: formulários, API, tools da IA |
| Backend | Supabase (Postgres 15+, Auth, Storage, Realtime, pg_cron) | |
| IA | Vercel AI SDK + Claude (Sonnet como padrão, Haiku para tarefas baratas) | Route Handlers no Next.js, consumidos também pelo mobile |
| Editor | **BlockNote** (sobre Tiptap/ProseMirror) na web. No mobile: **10tap-editor** (Tiptap em WebView). | Formato comum: JSON do ProseMirror (ver riscos) |
| Calendário web | schedule-x (MIT) ou view própria | Decidir na Fase 2 após protótipo |
| Recorrência | RRULE (RFC 5545) via biblioteca `rrule` | Mesma lógica no core, web, mobile e IA |
| Gráficos | Recharts (web), victory-native (mobile) | |
| Testes | Vitest, pgTAP, Playwright, Maestro | Ver TESTING.md |

### Ajustes em relação ao prompt (justificativa)

- **IA nos Route Handlers do Next.js, e não em Edge Functions.** O AI SDK tem streaming e tool-calling maduros em Node. Fica um backend só para web e mobile, com deploy junto da web. As Edge Functions ficam para e-mail de convite e push.
- **Sem ORM (Drizzle/Prisma).** O RLS precisa que as queries rodem com o JWT do usuário via PostgREST. Um ORM com conexão direta contornaria o RLS. Os tipos são gerados com `supabase gen types`.

## 4. Estrutura de pastas

```
LIFE_OS/
├─ apps/
│  ├─ web/                 # Next.js
│  │  ├─ app/(auth)/ (app)/ api/ai/
│  │  ├─ components/       # componentes web (shadcn customizado)
│  │  └─ features/<modulo>/   # UI + hooks do módulo
│  └─ mobile/              # Expo Router
│     ├─ app/
│     └─ features/<modulo>/
├─ packages/
│  ├─ core/                # domínio puro: schemas Zod, regras (recorrência, XP, níveis, finanças), sem I/O
│  ├─ data/                # acesso a dados tipado (queries supabase-js + hooks TanStack Query), usado por web e mobile
│  ├─ ai/                  # definição das tools (Zod), prompts, política de confirmação
│  ├─ tokens/              # design tokens (cores, tipografia, espaçamento, raio, motion) → CSS vars + objeto TS
│  (tsconfig compartilhado = tsconfig.base.json na raiz; um pacote `config` só se houver eslint/prettier compartilhados)
├─ supabase/
│  ├─ migrations/          # SQL versionado (YYYYMMDDHHMMSS_nome.sql)
│  ├─ tests/               # pgTAP (RLS e invariantes)
│  ├─ functions/           # Edge Functions (convite por e-mail, push)
│  └─ seed.sql             # só para dev local
├─ docs/
└─ turbo.json, pnpm-workspace.yaml
```

Regra de dependência: `apps → data → core`, `apps → tokens`, `ai → core`. O `core` não importa nada de I/O.

## 5. Autenticação

- Supabase Auth com **e-mail + senha** e **magic link**. OAuth Google é opcional na Fase 8.
- Web: `@supabase/ssr` com cookies e middleware para renovar a sessão. Mobile: sessão em `expo-secure-store`.
- No signup, um trigger em `auth.users` cria `profiles` e `user_preferences`.
- Convites: um token aleatório (hash no banco) é enviado por e-mail. O aceite usa a RPC `accept_invite(token)`, que exige o e-mail do convite = e-mail do usuário logado.
- A service role key **nunca** vai para o cliente nem para as tools da IA. Fica só nas Edge Functions de e-mail/push.

## 6. Autorização (modelo de privacidade)

Cada linha de dado de domínio tem `owner_id`. Itens compartilháveis têm `workspace_id` (nullable):

- `workspace_id IS NULL` → **pessoal**: só `owner_id = auth.uid()`.
- `workspace_id = X` → **compartilhado**: membros de X (`is_workspace_member(X)`).
- **Finanças, hábitos pessoais, preferências, conversas da IA e XP pessoal não têm `workspace_id`.** São privados por construção, não por política.

Compartilhar é explícito: mover um item para um espaço é uma ação do dono. Participar de um espaço não dá acesso a nada pessoal de outro membro.

Papéis em um espaço: `owner` e `member`. Nada mais (sem papéis corporativos).

## 7. Sincronização

- Leitura e escrita via supabase-js com TanStack Query (atualizações otimistas e rollback em erro).
- **Realtime** (postgres_changes) só em telas de espaços compartilhados e notificações. O RLS também se aplica ao Realtime.
- Mobile: `persistQueryClient` em AsyncStorage para leitura offline. Escritas offline vão para uma fila simples, reenviadas ao reconectar. Conflito: last-write-wins por `updated_at`.
- Offline-first real (PowerSync) fica fora do MVP. Reavaliar após a Fase 8.

## 8. IA (resumo — detalhes em FEATURES.md §11 e SECURITY.md §5)

- Endpoint `POST /api/ai/chat` (streaming). Ele valida o JWT e cria um supabase client **com o JWT do usuário**, então toda tool está sujeita ao RLS.
- Tools definidas em `packages/ai` com Zod. Cada tool tem `risk: 'read' | 'write' | 'sensitive'`.
- `read`: executa direto. `write`: executa conforme a preferência do usuário (padrão: executa e mostra "desfazer"). `sensitive` (excluir, mexer em finanças, ações em espaço compartilhado, convites): cria uma linha em `ai_actions` com `status = 'pending'` e a UI pede confirmação.
- Toda execução fica em `ai_actions` (tool, argumentos, resultado, status).

## 9. Notificações

- Tabela `notifications` (in-app, Realtime) + `push_tokens`.
- O `pg_cron` roda a cada minuto e chama a função `dispatch_due_reminders()`, que enfileira lembretes. Uma Edge Function envia via Expo Push.
- Web push fica para a Fase 8 (opcional).

## 10. Busca global

Postgres full-text (`tsvector` com config `portuguese` + `unaccent`) + `pg_trgm` para prefixo/erro de digitação. Uma RPC `search_all(q)` faz UNION em tarefas, notas, projetos, metas e eventos. O RLS se aplica porque a função é `SECURITY INVOKER`.

## 11. ADRs

| # | Decisão | Status |
|---|---|---|
| ADR-001 | Monorepo pnpm + Turborepo | Proposta |
| ADR-002 | RLS como fonte de verdade de acesso; sem ORM | Proposta |
| ADR-003 | Tokens compartilhados, componentes por plataforma (sem UI universal no MVP) | Proposta |
| ADR-004 | Online-first + cache; offline-first adiado | Proposta |
| ADR-005 | IA em Route Handlers do Next.js com JWT do usuário | Proposta |
| ADR-006 | Modelo de visibilidade `workspace_id NULL = pessoal`; finanças sem `workspace_id` | Proposta |
| ADR-007 | Recorrência via RRULE + ocorrências materializadas só quando há estado (concluída/editada) | Proposta |
| ADR-008 | Valores monetários em `bigint` (centavos) + `currency` | Proposta |
