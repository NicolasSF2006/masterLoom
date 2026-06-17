import { z } from "zod";

export const createCampaignSchema = z.object({
  name: z
    .string()
    .min(1, "O nome da campanha é obrigatório.")
    .min(3, "O nome precisa ter pelo menos 3 caracteres."),
  description: z.string().optional(),
});

export type CreateCampaignFormData = z.infer<typeof createCampaignSchema>;
