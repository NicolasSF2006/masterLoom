import { supabase } from "@/lib/supabase";
import type { CreateEnemyFormData } from "@/features/enemies/schemas/enemySchemas";
import type { Enemy } from "@/features/enemies/types/enemy";

type CreateEnemyInput = CreateEnemyFormData & {
  campaignId: string;
  createdBy: string;
};

type UpdateEnemyInput = CreateEnemyFormData & {
  enemyId: string;
};

export async function getCampaignEnemies(campaignId: string) {
  const { data, error } = await supabase
    .from("enemies")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Enemy[];
}

export async function createEnemy({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateEnemyInput) {
  const { data, error } = await supabase
    .from("enemies")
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

  return data as Enemy;
}

export async function updateEnemy({
  enemyId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateEnemyInput) {
  const { data, error } = await supabase
    .from("enemies")
    .update({
      template_id: template_id ?? null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", enemyId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Enemy;
}

export async function deleteEnemy(enemyId: string) {
  const { error } = await supabase
    .from("enemies")
    .delete()
    .eq("id", enemyId);

  if (error) {
    throw new Error(error.message);
  }
}
