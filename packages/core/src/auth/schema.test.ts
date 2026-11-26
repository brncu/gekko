import { describe, expect, it } from "vitest";
import { credentialsSchema } from "./schema";

describe("credentialsSchema", () => {
  it("normaliza o e-mail (trim + minúsculas)", () => {
    const r = credentialsSchema.parse({ email: "  Ana@Gekko.TEST ", password: "12345678" });
    expect(r.email).toBe("ana@gekko.test");
  });

  it("rejeita e-mail inválido", () => {
    expect(credentialsSchema.safeParse({ email: "ana", password: "12345678" }).success).toBe(false);
  });

  it("exige senha com pelo menos 8 caracteres", () => {
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "1234567" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "12345678" }).success).toBe(true);
  });

  it("mensagens em português", () => {
    const r = credentialsSchema.safeParse({ email: "x", password: "1" });
    const msgs = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(msgs).toContain("E-mail inválido");
    expect(msgs).toContain("A senha precisa ter pelo menos 8 caracteres");
  });
});
