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
import { CreateItemForm } from "@/features/items/components/CreateItemForm";
import { ItemList } from "@/features/items/components/ItemList";
import type { CreateItemFormData } from "@/features/items/schemas/itemSchemas";
import {
  createItem,
  deleteItem,
  getCampaignItems,
  updateItem,
} from "@/features/items/services/itemService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignItemsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

  const {
    data: items,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-items", campaignId],
    queryFn: () => getCampaignItems(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const itemTemplates = (templates || []).filter(
    (template) => template.type === "item",
  );

  const createItemMutation = useMutation({
    mutationFn: createItem,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-items", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: deleteItem,
    onMutate: (itemId) => {
      setDeletingItemId(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-items", campaignId],
      });
    },
    onSettled: () => {
      setDeletingItemId(null);
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: updateItem,
    onMutate: (data) => {
      setUpdatingItemId(data.itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-items", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingItemId(null);
    },
  });

  async function handleCreateItem(data: CreateItemFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createItemMutation.mutateAsync({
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

  function handleDeleteItem(itemId: string) {
    deleteItemMutation.mutate(itemId);
  }

  async function handleUpdateItem(itemId: string, data: CreateItemFormData) {
    await updateItemMutation.mutateAsync({
      itemId,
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
          <h2 className="text-xl font-semibold">Itens</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Itens importantes da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar item
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo item</DialogTitle>
            </DialogHeader>

            <CreateItemForm
              templates={itemTemplates}
              isSubmitting={createItemMutation.isPending}
              onSubmit={handleCreateItem}
            />

            {createItemMutation.error && (
              <p className="text-sm text-destructive">
                {createItemMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteItemMutation.error && (
        <p className="text-sm text-destructive">
          {deleteItemMutation.error.message}
        </p>
      )}

      {updateItemMutation.error && (
        <p className="text-sm text-destructive">
          {updateItemMutation.error.message}
        </p>
      )}

      <ItemList
        items={items}
        templates={itemTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingItemId={deletingItemId}
        updatingItemId={updatingItemId}
        onDeleteItem={handleDeleteItem}
        onUpdateItem={handleUpdateItem}
      />
    </div>
  );
}
