export type SearchResultType =
  | "npc"
  | "character"
  | "item"
  | "shop"
  | "location"
  | "enemy"
  | "note";

export type SearchResult = {
  id: string;
  type: SearchResultType;
  title: string;
  description: string | null;
  path: string;
};
