import { supabase } from "@/lib/supabase";
import type { CreateShopFormData } from "@/features/shops/schemas/shopSchemas";
import type { Shop } from "@/features/shops/types/shop";

type CreateShopInput = CreateShopFormData & {
  campaignId: string;
  createdBy: string;
};

type UpdateShopInput = CreateShopFormData & {
  shopId: string;
};

export async function getCampaignShops(campaignId: string) {
  const { data, error } = await supabase
    .from("shops")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Shop[];
}

export async function createShop({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateShopInput) {
  const { data, error } = await supabase
    .from("shops")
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

  return data as Shop;
}

export async function updateShop({
  shopId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateShopInput) {
  const { data, error } = await supabase
    .from("shops")
    .update({
      template_id: template_id ?? null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", shopId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Shop;
}

export async function deleteShop(shopId: string) {
  const { error } = await supabase.from("shops").delete().eq("id", shopId);

  if (error) {
    throw new Error(error.message);
  }
}
