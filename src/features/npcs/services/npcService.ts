import { supabase } from "@/lib/supabase";

import type { Npc, NpcTemplateData } from "@/features/npcs/types/npc";

type CreateNpcParams = {
  campaignId: string;
  createdBy: string;
  template_id?: string | null;
  name: string;
  public_description?: string;
  private_notes?: string;
  template_data_json?: NpcTemplateData;
  is_visible_to_players: boolean;
};

export async function createNpc({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateNpcParams) {
  const { data, error } = await supabase
    .from("npcs")
    .insert({
      campaign_id: campaignId,
      created_by: createdBy,
      template_id: template_id || null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .select()
    .single<Npc>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCampaignNpcs(campaignId: string) {
  const { data, error } = await supabase
    .from("npcs")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Npc[];
}

export async function deleteNpc(npcId: string) {
  const { error } = await supabase.from("npcs").delete().eq("id", npcId);

  if (error) {
    throw new Error(error.message);
  }
}

type UpdateNpcParams = {
  npcId: string;
  template_id?: string | null;
  name: string;
  public_description?: string;
  private_notes?: string;
  template_data_json?: NpcTemplateData;
  is_visible_to_players: boolean;
};

export async function updateNpc({
  npcId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateNpcParams) {
  const { data, error } = await supabase
    .from("npcs")
    .update({
      template_id: template_id || null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", npcId)
    .select()
    .single<Npc>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
