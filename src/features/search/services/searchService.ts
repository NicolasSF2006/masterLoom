import { supabase } from "@/lib/supabase";
import type { SearchResult } from "@/features/search/types/search";

type SearchTableConfig = {
  table: string;
  type: SearchResult["type"];
  titleColumn: string;
  descriptionColumn: string;
  path: string;
};

const searchTables: SearchTableConfig[] = [
  {
    table: "npcs",
    type: "npc",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "npcs",
  },
  {
    table: "characters",
    type: "character",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "characters",
  },
  {
    table: "items",
    type: "item",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "items",
  },
  {
    table: "shops",
    type: "shop",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "shops",
  },
  {
    table: "locations",
    type: "location",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "locations",
  },
  {
    table: "enemies",
    type: "enemy",
    titleColumn: "name",
    descriptionColumn: "public_description",
    path: "enemies",
  },
  {
    table: "campaign_notes",
    type: "note",
    titleColumn: "title",
    descriptionColumn: "content",
    path: "notes",
  },
];

export async function searchCampaignContent(
  campaignId: string,
  searchTerm: string,
) {
  const normalizedSearchTerm = searchTerm.trim();

  if (normalizedSearchTerm.length < 2) {
    return [];
  }

  const results = await Promise.all(
    searchTables.map(async (config) => {
      const { data, error } = await supabase
        .from(config.table)
        .select(
          `id, ${config.titleColumn}, ${config.descriptionColumn}`,
        )
        .eq("campaign_id", campaignId)
        .or(
          `${config.titleColumn}.ilike.%${normalizedSearchTerm}%,${config.descriptionColumn}.ilike.%${normalizedSearchTerm}%`,
        )
        .limit(5);

      if (error) {
        throw new Error(error.message);
      }

      return (data || []).map((item) => {
        const record = item as Record<string, string | null>;

        return {
          id: String(record.id),
          type: config.type,
          title: String(record[config.titleColumn] || "Sem título"),
          description: record[config.descriptionColumn] || null,
          path: config.path,
        } satisfies SearchResult;
      });
    }),
  );

  return results.flat();
}
