import { describe, expect, it } from "vitest";
import { taskInputSchema } from "./schema";

describe("taskInputSchema", () => {
  it("aplica padrões e remove espaços do título", () => {
    const t = taskInputSchema.parse({ title: "  Estudar cálculo  " });
    expect(t).toEqual({ title: "Estudar cálculo", status: "inbox", priority: 0 });
  });

  it("rejeita título vazio", () => {
    expect(taskInputSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejeita título com mais de 200 caracteres", () => {
    expect(taskInputSchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });

  it("aceita prioridade 0..3 e rejeita fora disso", () => {
    expect(taskInputSchema.safeParse({ title: "x", priority: 3 }).success).toBe(true);
    expect(taskInputSchema.safeParse({ title: "x", priority: 4 }).success).toBe(false);
  });

  it("aceita due_date no formato AAAA-MM-DD e rejeita data inválida", () => {
    expect(taskInputSchema.safeParse({ title: "x", due_date: "2026-12-01" }).success).toBe(true);
    expect(taskInputSchema.safeParse({ title: "x", due_date: "01/12/2026" }).success).toBe(false);
    expect(taskInputSchema.safeParse({ title: "x", due_date: "2026-02-30" }).success).toBe(false);
  });

  it("rejeita status desconhecido", () => {
    expect(taskInputSchema.safeParse({ title: "x", status: "feito" }).success).toBe(false);
  });
});
