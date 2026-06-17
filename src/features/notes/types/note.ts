export type CampaignNote = {
  id: string;
  campaign_id: string;
  created_by: string;
  title: string;
  content: string | null;
  is_visible_to_players: boolean;
  created_at: string;
  updated_at: string;
};
