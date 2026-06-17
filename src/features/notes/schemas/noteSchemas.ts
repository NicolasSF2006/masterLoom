import { z } from "zod";

export const createNoteSchema = z.object({
  title: z
    .string()
    .min(1, "O título da nota é obrigatório.")
    .min(2, "O título precisa ter pelo menos 2 caracteres."),
  content: z.string().optional(),
  is_visible_to_players: z.boolean(),
});

export type CreateNoteFormData = z.infer<typeof createNoteSchema>;
