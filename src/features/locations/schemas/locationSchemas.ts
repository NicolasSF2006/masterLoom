import { z } from "zod";

export const createLocationSchema = z.object({
  template_id: z.string().nullable().optional(),
  name: z
    .string()
    .min(1, "O nome do local é obrigatório.")
    .min(2, "O nome precisa ter pelo menos 2 caracteres."),
  public_description: z.string().optional(),
  private_notes: z.string().optional(),
  template_data_json: z.record(z.string(), z.unknown()),
  is_visible_to_players: z.boolean(),
});

export type CreateLocationFormData = z.infer<typeof createLocationSchema>;
