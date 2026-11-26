import { describe, expect, it } from "vitest";
import { taskInputSchema } from "./schema";

describe("taskInputSchema (versão simples: título + data opcional)", () => {
  it("remove espaços do título", () => {
    expect(taskInputSchema.parse({ title: "  Estudar cálculo  " })).toEqual({ title: "Estudar cálculo" });
  });

  it("rejeita título vazio com mensagem em português", () => {
    const r = taskInputSchema.safeParse({ title: "   " });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("Escreva a tarefa");
  });

  it("rejeita título com mais de 200 caracteres", () => {
    expect(taskInputSchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });

  it("aceita due_date AAAA-MM-DD e rejeita data inexistente ou em outro formato", () => {
    expect(taskInputSchema.safeParse({ title: "x", due_date: "2026-12-01" }).success).toBe(true);
    expect(taskInputSchema.safeParse({ title: "x", due_date: "01/12/2026" }).success).toBe(false);
    expect(taskInputSchema.safeParse({ title: "x", due_date: "2026-02-30" }).success).toBe(false);
  });

  it("data vazia do formulário vira sem data", () => {
    expect(taskInputSchema.parse({ title: "x", due_date: "" })).toEqual({ title: "x" });
  });
});
