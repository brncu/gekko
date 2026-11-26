/** Design tokens do Gekko — fonte única (ver docs/DESIGN_SYSTEM.md). */

const dark = {
  bg: "#0B0B0C",
  surface1: "#131315",
  surface2: "#1A1A1D",
  border: "#26262A",
  text: "#EDEDEF",
  textMuted: "#8B8B93",
  accent: "#E0A36A", // laranja do corpo do gecko (logo)
  accentAlt: "#8FB3A0", // sálvia — contraponto frio, uso secundário
  success: "#6FBF8E",
  warning: "#D9B36C",
  danger: "#E07A7A",
};

const light: typeof dark = {
  bg: "#FAFAF8",
  surface1: "#FFFFFF",
  surface2: "#F3F3F0",
  border: "#E4E4DF",
  text: "#1C1C1E",
  textMuted: "#6B6B70",
  accent: "#A85A24", // laranja gecko escurecido para AA sobre branco
  accentAlt: "#4F7A65",
  success: "#2F8A55",
  warning: "#A9781F",
  danger: "#C0443F",
};

export type ThemeColors = typeof dark;
export const themes = { dark, light } as const;

export const space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 56] as const;
export const radius = { sm: 6, md: 10, lg: 14, pill: 999 } as const;
export const motion = {
  fast: 120,
  base: 180,
  slow: 260,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
} as const;

const kebab = (s: string) => s.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase();

/** `surface1` → `--gk-surface-1: #131315;` (uma por linha). Prefixo próprio evita ciclo com `--color-*` do Tailwind. */
export function toCssVars(theme: ThemeColors): string {
  return Object.entries(theme)
    .map(([k, v]) => `--gk-${kebab(k)}: ${v};`)
    .join("\n");
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste WCAG entre duas cores #RRGGBB. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
