import { z } from "zod";

export const createShopItemSchema = z.object({
  item_id: z.string().min(1, "Selecione um item."),
  price: z.string().optional(),
  quantity: z
    .union([
      z.number().min(0, "A quantidade não pode ser negativa."),
      z.literal(""),
      z.null(),
    ])
    .optional(),
  is_available: z.boolean(),
  private_notes: z.string().optional(),
});

export type CreateShopItemFormData = z.infer<typeof createShopItemSchema>;
