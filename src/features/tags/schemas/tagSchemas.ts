import { z } from "zod";

export const tagColors = [
  "#64748b",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
] as const;

export const createTagSchema = z.object({
  name: z
    .string()
    .min(1, "O nome da tag é obrigatório.")
    .min(2, "O nome precisa ter pelo menos 2 caracteres."),
  color: z.string().min(1, "Escolha uma cor."),
});

export type CreateTagFormData = z.infer<typeof createTagSchema>;
