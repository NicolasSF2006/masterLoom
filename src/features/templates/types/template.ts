export type TemplateType =
  | "npc"
  | "character"
  | "item"
  | "shop"
  | "enemy"
  | "location"
  | "other";

export type TemplateFieldType =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "select";

export type TemplateField = {
  id: string;
  label: string;
  type: TemplateFieldType;
  options?: string[];
};

export type Template = {
  id: string;
  campaign_id: string;
  created_by: string;
  name: string;
  type: TemplateType;
  description: string | null;
  fields_json: TemplateField[];
  created_at: string;
  updated_at: string;
};

export const templateTypeLabels: Record<TemplateType, string> = {
  npc: "NPC",
  character: "Personagem",
  item: "Item",
  shop: "Loja",
  enemy: "Inimigo",
  location: "Local",
  other: "Outro",
};

export const templateFieldTypeLabels: Record<TemplateFieldType, string> = {
  text: "Texto curto",
  textarea: "Texto longo",
  number: "Número",
  checkbox: "Checkbox",
  select: "Seleção",
};
