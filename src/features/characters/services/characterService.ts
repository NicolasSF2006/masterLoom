import { supabase } from "@/lib/supabase";

import type {
  Character,
  CharacterTemplateData,
} from "@/features/characters/types/character";

type CreateCharacterParams = {
  campaignId: string;
  createdBy: string;
  template_id?: string | null;
  name: string;
  public_description?: string;
  private_notes?: string;
  template_data_json?: CharacterTemplateData;
  is_visible_to_players: boolean;
};

export async function createCharacter({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateCharacterParams) {
  const { data, error } = await supabase
    .from("characters")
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
    .single<Character>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCampaignCharacters(campaignId: string) {
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Character[];
}

export async function deleteCharacter(characterId: string) {
  const { error } = await supabase
    .from("characters")
    .delete()
    .eq("id", characterId);

  if (error) {
    throw new Error(error.message);
  }
}

type UpdateCharacterParams = {
  characterId: string;
  template_id?: string | null;
  name: string;
  public_description?: string;
  private_notes?: string;
  template_data_json?: CharacterTemplateData;
  is_visible_to_players: boolean;
};

export async function updateCharacter({
  characterId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateCharacterParams) {
  const { data, error } = await supabase
    .from("characters")
    .update({
      template_id: template_id || null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", characterId)
    .select()
    .single<Character>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
