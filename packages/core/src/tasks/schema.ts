import { z } from "zod";

export const TASK_STATUSES = ["inbox", "todo", "doing", "done", "canceled"] as const;

/** Data de calendário AAAA-MM-DD que existe de fato (rejeita 2026-02-30). */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}, "Data inválida");

/** Entrada de criação de tarefa: compartilhada por formulários, API e tools da IA. */
export const taskInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  status: z.enum(TASK_STATUSES).default("inbox"),
  priority: z.number().int().min(0).max(3).default(0),
  due_date: isoDate.optional(),
});

export type TaskInput = z.infer<typeof taskInputSchema>;
