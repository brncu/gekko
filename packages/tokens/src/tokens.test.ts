import { describe, expect, it } from "vitest";
import { contrastRatio, themes, toCssVars } from "./tokens";

/** Matiz HSL (0–360) de #RRGGBB. */
function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

describe("toCssVars", () => {
  it("gera variáveis CSS kebab-case para cada cor do tema", () => {
    const css = toCssVars(themes.dark);
    expect(css).toContain("--gk-bg: #0B0B0C;");
    expect(css).toContain("--gk-text-muted: #8B8B93;");
    expect(css).toContain("--gk-surface-1: #131315;");
  });
});

describe("contraste (WCAG AA ≥ 4.5 para texto)", () => {
  for (const [name, t] of Object.entries(themes)) {
    it(`${name}: text e text-muted sobre bg e surface1`, () => {
      for (const fg of [t.text, t.textMuted]) {
        for (const bg of [t.bg, t.surface1]) {
          expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }

  for (const [name, t] of Object.entries(themes)) {
    it(`${name}: accent (usado em texto) legível sobre bg e surface1`, () => {
      for (const bg of [t.bg, t.surface1]) {
        expect(contrastRatio(t.accent, bg)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${name}: accent é o laranja da marca Gekko (matiz 15°–40°)`, () => {
      expect(hue(t.accent)).toBeGreaterThanOrEqual(15);
      expect(hue(t.accent)).toBeLessThanOrEqual(40);
    });
  }

  it("contrastRatio de preto sobre branco é 21", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });
});
