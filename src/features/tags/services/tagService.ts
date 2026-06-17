import { supabase } from "@/lib/supabase";
import type { CreateTagFormData } from "@/features/tags/schemas/tagSchemas";
import type { Tag, TagEntityType, TagLink } from "@/features/tags/types/tag";

type CreateTagInput = CreateTagFormData & {
  campaignId: string;
  createdBy: string;
};

type UpdateTagInput = CreateTagFormData & {
  tagId: string;
};

type AddTagLinkInput = {
  campaignId: string;
  tagId: string;
  entityType: TagEntityType;
  entityId: string;
};

type RemoveTagLinkInput = {
  tagId: string;
  entityType: TagEntityType;
  entityId: string;
};

export async function getCampaignTags(campaignId: string) {
  const { data, error } = await supabase
    .from("tags")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as Tag[];
}

export async function createTag({
  campaignId,
  createdBy,
  name,
  color,
}: CreateTagInput) {
  const { data, error } = await supabase
    .from("tags")
    .insert({
      campaign_id: campaignId,
      created_by: createdBy,
      name: name.trim(),
      color,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Tag;
}

export async function updateTag({ tagId, name, color }: UpdateTagInput) {
  const { data, error } = await supabase
    .from("tags")
    .update({
      name: name.trim(),
      color,
    })
    .eq("id", tagId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Tag;
}

export async function deleteTag(tagId: string) {
  const { error } = await supabase.from("tags").delete().eq("id", tagId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getEntityTagLinks(
  entityType: TagEntityType,
  entityId: string,
) {
  const { data, error } = await supabase
    .from("tag_links")
    .select("*")
    .eq("entity_type", entityType)
    .eq("entity_id", entityId);

  if (error) {
    throw new Error(error.message);
  }

  return data as TagLink[];
}

export async function getCampaignTagLinks(campaignId: string) {
  const { data, error } = await supabase
    .from("tag_links")
    .select("*")
    .eq("campaign_id", campaignId);

  if (error) {
    throw new Error(error.message);
  }

  return data as TagLink[];
}

export async function addTagLink({
  campaignId,
  tagId,
  entityType,
  entityId,
}: AddTagLinkInput) {
  const { data, error } = await supabase
    .from("tag_links")
    .insert({
      campaign_id: campaignId,
      tag_id: tagId,
      entity_type: entityType,
      entity_id: entityId,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as TagLink;
}

export async function removeTagLink({
  tagId,
  entityType,
  entityId,
}: RemoveTagLinkInput) {
  const { error } = await supabase
    .from("tag_links")
    .delete()
    .eq("tag_id", tagId)
    .eq("entity_type", entityType)
    .eq("entity_id", entityId);

  if (error) {
    throw new Error(error.message);
  }
}
