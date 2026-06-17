import { supabase } from "@/lib/supabase";

import type { Campaign } from "@/features/campaigns/types/campaign";

type CreateCampaignParams = {
  name: string;
  description?: string;
  ownerId: string;
};

export async function createCampaign({
  name,
  description,
  ownerId,
}: CreateCampaignParams) {
  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .insert({
      name,
      description: description || null,
      owner_id: ownerId,
    })
    .select()
    .single<Campaign>();

  if (campaignError) {
    throw new Error(campaignError.message);
  }

  const { error: memberError } = await supabase
    .from("campaign_members")
    .insert({
      campaign_id: campaign.id,
      user_id: ownerId,
      role: "master",
    });

  if (memberError) {
    throw new Error(memberError.message);
  }

  return campaign;
}

export async function getMyCampaigns() {
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as Campaign[];
}

export async function getCampaignById(campaignId: string) {
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", campaignId)
    .single<Campaign>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
