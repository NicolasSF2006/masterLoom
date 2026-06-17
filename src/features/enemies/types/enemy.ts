export type EnemyTemplateData = Record<string, unknown>;

export type Enemy = {
  id: string;
  campaign_id: string;
  created_by: string;
  template_id: string | null;
  name: string;
  public_description: string | null;
  private_notes: string | null;
  template_data_json: EnemyTemplateData;
  is_visible_to_players: boolean;
  created_at: string;
  updated_at: string;
};
