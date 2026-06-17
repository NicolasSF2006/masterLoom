export type Campaign = {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

export type CampaignMemberRole = "master" | "co_master" | "player";

export type CampaignMember = {
  id: string;
  campaign_id: string;
  user_id: string;
  role: CampaignMemberRole;
  created_at: string;
};
