import { supabase } from "@/lib/supabase";

export type CampaignMemberRole = "master" | "player";

export type CampaignMember = {
  id: string;
  campaign_id: string;
  user_id: string;
  role: CampaignMemberRole;
  created_at: string;
};

export async function getMyCampaignMembership(campaignId: string) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("Você precisa estar logado.");
  }

  const { data, error } = await supabase
    .from("campaign_members")
    .select("*")
    .eq("campaign_id", campaignId)
    .eq("user_id", user.id)
    .single();

  if (error) {
    throw error;
  }

  return data as CampaignMember;
}
