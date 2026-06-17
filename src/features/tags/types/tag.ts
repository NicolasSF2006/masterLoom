export type Tag = {
  id: string;
  campaign_id: string;
  created_by: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export type TagEntityType =
  | "npc"
  | "character"
  | "item"
  | "shop"
  | "location"
  | "enemy"
  | "note";

export type TagLink = {
  id: string;
  campaign_id: string;
  tag_id: string;
  entity_type: TagEntityType;
  entity_id: string;
  created_at: string;
};

export type TagWithLinks = Tag & {
  links?: TagLink[];
};
