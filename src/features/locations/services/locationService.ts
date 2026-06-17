import { supabase } from "@/lib/supabase";
import type { CreateLocationFormData } from "@/features/locations/schemas/locationSchemas";
import type { Location } from "@/features/locations/types/location";

type CreateLocationInput = CreateLocationFormData & {
  campaignId: string;
  createdBy: string;
};

type UpdateLocationInput = CreateLocationFormData & {
  locationId: string;
};

export async function getCampaignLocations(campaignId: string) {
  const { data, error } = await supabase
    .from("locations")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Location[];
}

export async function createLocation({
  campaignId,
  createdBy,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: CreateLocationInput) {
  const { data, error } = await supabase
    .from("locations")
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

  return data as Location;
}

export async function updateLocation({
  locationId,
  template_id,
  name,
  public_description,
  private_notes,
  template_data_json,
  is_visible_to_players,
}: UpdateLocationInput) {
  const { data, error } = await supabase
    .from("locations")
    .update({
      template_id: template_id ?? null,
      name,
      public_description: public_description || null,
      private_notes: private_notes || null,
      template_data_json: template_data_json || {},
      is_visible_to_players,
    })
    .eq("id", locationId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Location;
}

export async function deleteLocation(locationId: string) {
  const { error } = await supabase
    .from("locations")
    .delete()
    .eq("id", locationId);

  if (error) {
    throw new Error(error.message);
  }
}
