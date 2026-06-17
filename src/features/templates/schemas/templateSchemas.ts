import { z } from "zod";

export const templateFieldSchema = z
  .object({
    id: z.string(),
    label: z
      .string()
      .min(1, "O nome do campo é obrigatório.")
      .min(2, "O nome do campo precisa ter pelo menos 2 caracteres."),
    type: z.enum(["text", "textarea", "number", "checkbox", "select"]),
    options: z.array(z.string()).optional(),
  })
  .superRefine((field, context) => {
    if (field.type !== "select") {
      return;
    }

    const validOptions = field.options?.filter(
      (option) => option.trim().length > 0,
    );

    if (!validOptions || validOptions.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["options"],
        message: "Campos do tipo seleção precisam ter pelo menos uma opção.",
      });
    }
  });

export const createTemplateSchema = z.object({
  name: z
    .string()
    .min(1, "O nome do template é obrigatório.")
    .min(3, "O nome precisa ter pelo menos 3 caracteres."),
  type: z.enum([
    "npc",
    "character",
    "item",
    "shop",
    "enemy",
    "location",
    "other",
  ]),
  description: z.string().optional(),
  fields_json: z.array(templateFieldSchema),
});

export type CreateTemplateFormData = z.infer<typeof createTemplateSchema>;
