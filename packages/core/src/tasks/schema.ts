import { z } from "zod";

/** Data de calendário AAAA-MM-DD que existe de fato (rejeita 2026-02-30). */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida").refine((s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}, "Data inválida");

/** Nova tarefa: só título e, se quiser, uma data. Usado no formulário e no servidor. */
export const taskInputSchema = z.object({
  title: z.string().trim().min(1, "Escreva a tarefa").max(200, "Máximo de 200 caracteres"),
  due_date: z.preprocess((v) => (v === "" || v === null ? undefined : v), isoDate.optional()),
});

export type TaskInput = z.infer<typeof taskInputSchema>;
