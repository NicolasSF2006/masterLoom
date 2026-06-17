import { supabase } from "@/lib/supabase";

import type {
  Template,
  TemplateField,
  TemplateType,
} from "@/features/templates/types/template";

type CreateTemplateParams = {
  campaignId: string;
  createdBy: string;
  name: string;
  type: TemplateType;
  description?: string;
  fields_json: TemplateField[];
};

function sanitizeTemplateFields(fields: TemplateField[]) {
  return fields.map((field) => ({
    id: field.id,
    label: field.label,
    type: field.type,
    options:
      field.type === "select"
        ? (field.options || []).filter((option) => option.trim().length > 0)
        : [],
  }));
}

export async function createTemplate({
  campaignId,
  createdBy,
  name,
  type,
  description,
  fields_json,
}: CreateTemplateParams) {
  const { data, error } = await supabase
    .from("templates")
    .insert({
      campaign_id: campaignId,
      created_by: createdBy,
      name,
      type,
      description: description || null,
      fields_json: sanitizeTemplateFields(fields_json),
    })
    .select()
    .single<Template>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCampaignTemplates(campaignId: string) {
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Template[];
}

export async function deleteTemplate(templateId: string) {
  const { error } = await supabase
    .from("templates")
    .delete()
    .eq("id", templateId);

  if (error) {
    throw new Error(error.message);
  }
}

type UpdateTemplateParams = {
  templateId: string;
  name: string;
  type: TemplateType;
  description?: string;
  fields_json: TemplateField[];
};

export async function updateTemplate({
  templateId,
  name,
  type,
  description,
  fields_json,
}: UpdateTemplateParams) {
  const { data, error } = await supabase
    .from("templates")
    .update({
      name,
      type,
      description: description || null,
      fields_json: sanitizeTemplateFields(fields_json),
    })
    .eq("id", templateId)
    .select()
    .single<Template>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
