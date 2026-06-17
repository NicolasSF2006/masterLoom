import { supabase } from "@/lib/supabase";

import type { CampaignNote } from "@/features/notes/types/note";

type CreateNoteParams = {
  campaignId: string;
  createdBy: string;
  title: string;
  content?: string;
  is_visible_to_players: boolean;
};

export async function createNote({
  campaignId,
  createdBy,
  title,
  content,
  is_visible_to_players,
}: CreateNoteParams) {
  const { data, error } = await supabase
    .from("campaign_notes")
    .insert({
      campaign_id: campaignId,
      created_by: createdBy,
      title,
      content: content || null,
      is_visible_to_players,
    })
    .select()
    .single<CampaignNote>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCampaignNotes(campaignId: string) {
  const { data, error } = await supabase
    .from("campaign_notes")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as CampaignNote[];
}

export async function deleteNote(noteId: string) {
  const { error } = await supabase
    .from("campaign_notes")
    .delete()
    .eq("id", noteId);

  if (error) {
    throw new Error(error.message);
  }
}

type UpdateNoteParams = {
  noteId: string;
  title: string;
  content?: string;
  is_visible_to_players: boolean;
};

export async function updateNote({
  noteId,
  title,
  content,
  is_visible_to_players,
}: UpdateNoteParams) {
  const { data, error } = await supabase
    .from("campaign_notes")
    .update({
      title,
      content: content || null,
      is_visible_to_players,
    })
    .eq("id", noteId)
    .select()
    .single<CampaignNote>();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
