import { z } from "zod";

export const createCharacterSchema = z.object({
  template_id: z.string().nullable().optional(),
  name: z
    .string()
    .min(1, "O nome do personagem é obrigatório.")
    .min(2, "O nome precisa ter pelo menos 2 caracteres."),
  public_description: z.string().optional(),
  private_notes: z.string().optional(),
  template_data_json: z.record(z.string(), z.unknown()),
  is_visible_to_players: z.boolean(),
});

export type CreateCharacterFormData = z.infer<typeof createCharacterSchema>;
