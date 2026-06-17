import { supabase } from "@/lib/supabase";
import type { CreateItemFormData } from "@/features/items/schemas/itemSchemas";
import type { Item } from "@/features/items/types/item";

type CreateItemInput = CreateItemFormData & {
  campaignId: string;
  createdBy: string;
};

type UpdateItemInput = CreateItemFormData & {
  itemId: string;
};

export async function getCampaignItems(campaignId: string) {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Item[];
}

export async function createItem({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateItemInput) {
  const { data, error } = await supabase
    .from("items")
    .insert({
      campaign_id: campaignId,
      created_by: createdBy,
      template_id: template_id ?? null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function updateItem({
  itemId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateItemInput) {
  const { data, error } = await supabase
    .from("items")
    .update({
      template_id: template_id ?? null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", itemId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function deleteItem(itemId: string) {
  const { error } = await supabase.from("items").delete().eq("id", itemId);

  if (error) {
    throw new Error(error.message);
  }
}
