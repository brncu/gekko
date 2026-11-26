import { describe, expect, it } from "vitest";
import { contrastRatio, themes, toCssVars } from "./tokens";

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

  it("contrastRatio de preto sobre branco é 21", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });
});
