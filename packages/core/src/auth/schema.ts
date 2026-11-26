import { z } from "zod";

/** Login/cadastro por e-mail e senha (web e mobile). */
export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("E-mail inválido")),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres").max(72),
});

export type Credentials = z.infer<typeof credentialsSchema>;
