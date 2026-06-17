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
import { CreateEnemyForm } from "@/features/enemies/components/CreateEnemyForm";
import { EnemyList } from "@/features/enemies/components/EnemyList";
import type { CreateEnemyFormData } from "@/features/enemies/schemas/enemySchemas";
import {
  createEnemy,
  deleteEnemy,
  getCampaignEnemies,
  updateEnemy,
} from "@/features/enemies/services/enemyService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignEnemiesPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingEnemyId, setDeletingEnemyId] = useState<string | null>(null);
  const [updatingEnemyId, setUpdatingEnemyId] = useState<string | null>(null);

  const {
    data: enemies,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-enemies", campaignId],
    queryFn: () => getCampaignEnemies(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const enemyTemplates = (templates || []).filter(
    (template) => template.type === "enemy",
  );

  const createEnemyMutation = useMutation({
    mutationFn: createEnemy,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-enemies", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteEnemyMutation = useMutation({
    mutationFn: deleteEnemy,
    onMutate: (enemyId) => {
      setDeletingEnemyId(enemyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-enemies", campaignId],
      });
    },
    onSettled: () => {
      setDeletingEnemyId(null);
    },
  });

  const updateEnemyMutation = useMutation({
    mutationFn: updateEnemy,
    onMutate: (data) => {
      setUpdatingEnemyId(data.enemyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-enemies", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingEnemyId(null);
    },
  });

  async function handleCreateEnemy(data: CreateEnemyFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createEnemyMutation.mutateAsync({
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

  function handleDeleteEnemy(enemyId: string) {
    deleteEnemyMutation.mutate(enemyId);
  }

  async function handleUpdateEnemy(enemyId: string, data: CreateEnemyFormData) {
    await updateEnemyMutation.mutateAsync({
      enemyId,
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
          <h2 className="text-xl font-semibold">Inimigos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Criaturas, monstros e ameaças da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar inimigo
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo inimigo</DialogTitle>
            </DialogHeader>

            <CreateEnemyForm
              templates={enemyTemplates}
              isSubmitting={createEnemyMutation.isPending}
              onSubmit={handleCreateEnemy}
            />

            {createEnemyMutation.error && (
              <p className="text-sm text-destructive">
                {createEnemyMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteEnemyMutation.error && (
        <p className="text-sm text-destructive">
          {deleteEnemyMutation.error.message}
        </p>
      )}

      {updateEnemyMutation.error && (
        <p className="text-sm text-destructive">
          {updateEnemyMutation.error.message}
        </p>
      )}

      <EnemyList
        enemies={enemies}
        templates={enemyTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingEnemyId={deletingEnemyId}
        updatingEnemyId={updatingEnemyId}
        onDeleteEnemy={handleDeleteEnemy}
        onUpdateEnemy={handleUpdateEnemy}
      />
    </div>
  );
}
