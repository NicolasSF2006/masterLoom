import { supabase } from "@/lib/supabase";

export type CampaignInvite = {
  id: string;
  campaign_id: string;
  code: string;
  created_by: string;
  role: "player" | "master";
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type CreateCampaignInviteInput = {
  campaignId: string;
  maxUses?: number | null;
  expiresAt?: string | null;
};

function generateInviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  return Array.from({ length: 6 }, () => {
    return alphabet[Math.floor(Math.random() * alphabet.length)];
  }).join("");
}

export async function listCampaignInvites(campaignId: string) {
  const { data, error } = await supabase
    .from("campaign_invites")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data as CampaignInvite[];
}

export async function createCampaignInvite({
  campaignId,
  maxUses = 5,
  expiresAt = null,
}: CreateCampaignInviteInput) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("Você precisa estar logado para gerar um convite.");
  }

  const attempts = 5;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const code = generateInviteCode();

    const { data, error } = await supabase
      .from("campaign_invites")
      .insert({
        campaign_id: campaignId,
        code,
        created_by: user.id,
        role: "player",
        max_uses: maxUses,
        expires_at: expiresAt,
      })
      .select("*")
      .single();

    if (!error) {
      return data as CampaignInvite;
    }

    if (error.code !== "23505") {
      throw error;
    }
  }

  throw new Error("Não foi possível gerar um código único. Tente novamente.");
}

export async function deactivateCampaignInvite(inviteId: string) {
  const { data, error } = await supabase
    .from("campaign_invites")
    .update({
      is_active: false,
    })
    .eq("id", inviteId)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data as CampaignInvite;
}

export async function joinCampaignByInviteCode(inviteCode: string) {
  const { data, error } = await supabase.rpc("join_campaign_by_invite_code", {
    invite_code: inviteCode,
  });

  if (error) {
    throw error;
  }

  return data as string;
}


export async function deleteCampaignInvite(inviteId: string) {
  const { error } = await supabase
    .from("campaign_invites")
    .delete()
    .eq("id", inviteId)
    .eq("is_active", false);

  if (error) {
    throw error;
  }
}
