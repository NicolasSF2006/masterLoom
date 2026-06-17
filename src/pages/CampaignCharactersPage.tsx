import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/features/auth/contexts/AuthContext";
import { CharacterList } from "@/features/characters/components/CharacterList";
import { CreateCharacterForm } from "@/features/characters/components/CreateCharacterForm";
import type { CreateCharacterFormData } from "@/features/characters/schemas/characterSchemas";
import {
  createCharacter,
  deleteCharacter,
  getCampaignCharacters,
  updateCharacter,
} from "@/features/characters/services/characterService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignCharactersPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingCharacterId, setDeletingCharacterId] = useState<string | null>(
    null,
  );
  const [updatingCharacterId, setUpdatingCharacterId] = useState<string | null>(
    null,
  );

  const {
    data: characters,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-characters", campaignId],
    queryFn: () => getCampaignCharacters(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const characterTemplates = (templates || []).filter(
    (template) => template.type === "character",
  );

  const createCharacterMutation = useMutation({
    mutationFn: createCharacter,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-characters", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteCharacterMutation = useMutation({
    mutationFn: deleteCharacter,
    onMutate: (characterId) => {
      setDeletingCharacterId(characterId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-characters", campaignId],
      });
    },
    onSettled: () => {
      setDeletingCharacterId(null);
    },
  });

  const updateCharacterMutation = useMutation({
    mutationFn: updateCharacter,
    onMutate: (data) => {
      setUpdatingCharacterId(data.characterId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-characters", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingCharacterId(null);
    },
  });

  async function handleCreateCharacter(data: CreateCharacterFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createCharacterMutation.mutateAsync({
      campaignId,
      createdBy: session.user.id,
      template_id: data.template_id,
      name: data.name,
      public_description: data.public_description,
      private_notes: data.private_notes,
      template_data_json: data.template_data_json,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  function handleDeleteCharacter(characterId: string) {
    deleteCharacterMutation.mutate(characterId);
  }

  async function handleUpdateCharacter(
    characterId: string,
    data: CreateCharacterFormData,
  ) {
    await updateCharacterMutation.mutateAsync({
      characterId,
      template_id: data.template_id,
      name: data.name,
      public_description: data.public_description,
      private_notes: data.private_notes,
      template_data_json: data.template_data_json,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Personagens</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Personagens da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar personagem
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo personagem</DialogTitle>
            </DialogHeader>

            <CreateCharacterForm
              templates={characterTemplates}
              isSubmitting={createCharacterMutation.isPending}
              onSubmit={handleCreateCharacter}
            />

            {createCharacterMutation.error && (
              <p className="text-sm text-destructive">
                {createCharacterMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteCharacterMutation.error && (
        <p className="text-sm text-destructive">
          {deleteCharacterMutation.error.message}
        </p>
      )}

      {updateCharacterMutation.error && (
        <p className="text-sm text-destructive">
          {updateCharacterMutation.error.message}
        </p>
      )}

      <CharacterList
        characters={characters}
        templates={characterTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingCharacterId={deletingCharacterId}
        updatingCharacterId={updatingCharacterId}
        onDeleteCharacter={handleDeleteCharacter}
        onUpdateCharacter={handleUpdateCharacter}
      />
    </div>
  );
}
