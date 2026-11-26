# DESIGN SYSTEM — Gekko

Fonte da verdade visual. Os tokens vivem em `packages/tokens`. A web os consome como CSS variables (Tailwind) e o mobile como objeto TS (NativeWind).

## 1. Personalidade

Calmo, denso sem ser apertado, rápido. É um "sistema operacional pessoal": teclado primeiro na web, polegar primeiro no mobile. A cor é usada para **significado** (estado, prioridade, área), não para decorar.

Para evitar a cara de template: sem gradientes roxos, sem cards flutuantes com sombra pesada e sem emojis como ícones. Ícones em linha fina e consistente (Lucide). Bordas de 1px e superfícies em camadas, em vez de sombras.

## 2. Cores (tokens semânticos)

| Token | Dark Premium | Light Minimal |
|---|---|---|
| `bg` | #0B0B0C | #FAFAF8 (off-white) |
| `surface-1` | #131315 | #FFFFFF |
| `surface-2` | #1A1A1D | #F3F3F0 |
| `border` | #26262A | #E4E4DF |
| `text` | #EDEDEF | #1C1C1E (grafite) |
| `text-muted` | #8B8B93 | #6B6B70 |
| `accent` (laranja Gekko, do logo) | #E0A36A | #A85A24 |
| `accent-alt` (sálvia, secundário) | #8FB3A0 | #4F7A65 |
| `success` / `warning` / `danger` | #6FBF8E / #D9B36C / #E07A7A | #2F8A55 / #A9781F / #C0443F |

- Accent fixo = laranja do logo Gekko (decisão de 2026-11-26). No light ele é escurecido para AA. Teste em `packages/tokens` garante contraste ≥ 4.5 e matiz 15°–40°.
- Logo: gecko-leopardo (corpo ~#E0A36A, manchas ~#8E4B2E, barriga ~#F7E08A), valores aproximados tirados de captura. O gecko serve de ícone do app/favicon; na UI o nome vai em Geist, sem o contorno do logo. Arquivos PNG/SVG pendentes (exportar do Canva para `apps/web/public/`).
- Contraste mínimo AA (4.5:1 para texto), validado automaticamente em `packages/tokens/src/tokens.test.ts`.
- Atenção: `warning` (#D9B36C) e `accent` são próximos no dark. Nunca usar warning sem ícone/texto (estado não depende só de cor).
- Áreas da vida (estudos, trabalho, academia…) têm uma cor discreta por área, usada só em marcadores pequenos.

## 3. Tipografia

- UI: **Inter** (variável) ou **Geist**. Decidir com protótipo. Números tabulares (`font-variant-numeric: tabular-nums`) em finanças e estatísticas.
- Escala: 12 / 13 / 14 (base web) / 16 (base mobile) / 18 / 22 / 28 / 36.
- Pesos: 400, 500, 600. Sem 700+ exceto em números de destaque.

## 4. Espaçamento, raio, elevação

- Grade de 4px. Escala: 4, 8, 12, 16, 20, 24, 32, 40, 56.
- Raio: 6 (inputs/botões), 10 (cards), 14 (sheets mobile), 999 (pills).
- Elevação por cor de superfície. Sombra só em popovers/menus.

## 5. Motion

- Duração: 120ms (hover/press), 180ms (abrir/fechar), 260ms (mudança de tela).
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Microinterações: check de tarefa com risco animado e +XP flutuante discreto; streak com pulso leve; arrastar e soltar com placeholder.
- `prefers-reduced-motion` desliga as animações não essenciais.

## 6. Componentes base (Fase 1)

Button, IconButton, Input, Textarea, Select, Checkbox (com animação de conclusão), DatePicker, Dialog/Sheet, Popover, Command palette (⌘K, web), Toast, Tooltip, Tabs, Badge/Pill, Avatar, EmptyState, Skeleton, ErrorState, ListItem, SectionHeader.

Todo componente de dados tem três estados desenhados: **carregando (skeleton)**, **vazio (com ação sugerida)** e **erro (com tentar de novo)**.

## 7. Layout

- Web: sidebar recolhível (módulos + espaços), conteúdo central, painel de detalhe à direita (estilo inspector). ⌘K para tudo. Captura rápida global (tecla `Q`) para a Caixa de entrada.
- Mobile: tab bar com 5 itens (Hoje, Tarefas, Calendário, Notas, Mais), botão de captura rápida e sheets para detalhe.
- Breakpoints web: 640 / 1024 / 1440.

## 8. Acessibilidade

Foco visível, navegação completa por teclado, labels em todos os controles, alvos de toque ≥ 44px, e nada comunicado só por cor.
