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
import { CreateShopForm } from "@/features/shops/components/CreateShopForm";
import { ShopList } from "@/features/shops/components/ShopList";
import type { CreateShopFormData } from "@/features/shops/schemas/shopSchemas";
import {
  createShop,
  deleteShop,
  getCampaignShops,
  updateShop,
} from "@/features/shops/services/shopService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignShopsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingShopId, setDeletingShopId] = useState<string | null>(null);
  const [updatingShopId, setUpdatingShopId] = useState<string | null>(null);

  const {
    data: shops,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-shops", campaignId],
    queryFn: () => getCampaignShops(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const shopTemplates = (templates || []).filter(
    (template) => template.type === "shop",
  );

  const createShopMutation = useMutation({
    mutationFn: createShop,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-shops", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteShopMutation = useMutation({
    mutationFn: deleteShop,
    onMutate: (shopId) => {
      setDeletingShopId(shopId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-shops", campaignId],
      });
    },
    onSettled: () => {
      setDeletingShopId(null);
    },
  });

  const updateShopMutation = useMutation({
    mutationFn: updateShop,
    onMutate: (data) => {
      setUpdatingShopId(data.shopId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-shops", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingShopId(null);
    },
  });

  async function handleCreateShop(data: CreateShopFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createShopMutation.mutateAsync({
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

  function handleDeleteShop(shopId: string) {
    deleteShopMutation.mutate(shopId);
  }

  async function handleUpdateShop(shopId: string, data: CreateShopFormData) {
    await updateShopMutation.mutateAsync({
      shopId,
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
          <h2 className="text-xl font-semibold">Lojas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Lojas, vendedores e mercados da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar loja
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Nova loja</DialogTitle>
            </DialogHeader>

            <CreateShopForm
              templates={shopTemplates}
              isSubmitting={createShopMutation.isPending}
              onSubmit={handleCreateShop}
            />

            {createShopMutation.error && (
              <p className="text-sm text-destructive">
                {createShopMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteShopMutation.error && (
        <p className="text-sm text-destructive">
          {deleteShopMutation.error.message}
        </p>
      )}

      {updateShopMutation.error && (
        <p className="text-sm text-destructive">
          {updateShopMutation.error.message}
        </p>
      )}

      <ShopList
        shops={shops}
        templates={shopTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingShopId={deletingShopId}
        updatingShopId={updatingShopId}
        onDeleteShop={handleDeleteShop}
        onUpdateShop={handleUpdateShop}
      />
    </div>
  );
}
