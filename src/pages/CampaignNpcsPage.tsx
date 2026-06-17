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
import { CreateNpcForm } from "@/features/npcs/components/CreateNpcForm";
import { NpcList } from "@/features/npcs/components/NpcList";
import type { CreateNpcFormData } from "@/features/npcs/schemas/npcSchemas";
import {
  createNpc,
  deleteNpc,
  getCampaignNpcs,
  updateNpc,
} from "@/features/npcs/services/npcService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignNpcsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingNpcId, setDeletingNpcId] = useState<string | null>(null);
  const [updatingNpcId, setUpdatingNpcId] = useState<string | null>(null);

  const {
    data: npcs,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-npcs", campaignId],
    queryFn: () => getCampaignNpcs(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const npcTemplates = (templates || []).filter(
    (template) => template.type === "npc",
  );

  const createNpcMutation = useMutation({
    mutationFn: createNpc,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-npcs", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteNpcMutation = useMutation({
    mutationFn: deleteNpc,
    onMutate: (npcId) => {
      setDeletingNpcId(npcId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-npcs", campaignId],
      });
    },
    onSettled: () => {
      setDeletingNpcId(null);
    },
  });

  const updateNpcMutation = useMutation({
    mutationFn: updateNpc,
    onMutate: (data) => {
      setUpdatingNpcId(data.npcId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-npcs", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingNpcId(null);
    },
  });

  async function handleCreateNpc(data: CreateNpcFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createNpcMutation.mutateAsync({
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

  function handleDeleteNpc(npcId: string) {
    deleteNpcMutation.mutate(npcId);
  }

  async function handleUpdateNpc(npcId: string, data: CreateNpcFormData) {
    await updateNpcMutation.mutateAsync({
      npcId,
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
          <h2 className="text-xl font-semibold">NPCs</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Personagens não jogáveis da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar NPC
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo NPC</DialogTitle>
            </DialogHeader>

            <CreateNpcForm
              templates={npcTemplates}
              isSubmitting={createNpcMutation.isPending}
              onSubmit={handleCreateNpc}
            />

            {createNpcMutation.error && (
              <p className="text-sm text-destructive">
                {createNpcMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteNpcMutation.error && (
        <p className="text-sm text-destructive">
          {deleteNpcMutation.error.message}
        </p>
      )}

      {updateNpcMutation.error && (
        <p className="text-sm text-destructive">
          {updateNpcMutation.error.message}
        </p>
      )}

      <NpcList
        npcs={npcs}
        templates={npcTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingNpcId={deletingNpcId}
        updatingNpcId={updatingNpcId}
        onDeleteNpc={handleDeleteNpc}
        onUpdateNpc={handleUpdateNpc}
      />
    </div>
  );
}
