import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getCampaignItems } from "@/features/items/services/itemService";
import type { Shop } from "@/features/shops/types/shop";
import { CreateShopItemForm } from "@/features/shop-items/components/CreateShopItemForm";
import { ShopItemList } from "@/features/shop-items/components/ShopItemList";
import type { CreateShopItemFormData } from "@/features/shop-items/schemas/shopItemSchemas";
import {
  createShopItem,
  deleteShopItem,
  getShopItems,
  updateShopItem,
} from "@/features/shop-items/services/shopItemService";

type ShopInventoryDialogProps = {
  shop: Shop;
};

export function ShopInventoryDialog({ shop }: ShopInventoryDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [deletingShopItemId, setDeletingShopItemId] = useState<string | null>(
    null,
  );
  const [updatingShopItemId, setUpdatingShopItemId] = useState<string | null>(
    null,
  );

  const queryClient = useQueryClient();

  const {
    data: shopItems,
    isLoading: isLoadingShopItems,
    isError: isShopItemsError,
  } = useQuery({
    queryKey: ["shop-items", shop.id],
    queryFn: () => getShopItems(shop.id),
    enabled: isOpen,
  });

  const { data: shopItemsCount } = useQuery({
    queryKey: ["shop-items-count", shop.id],
    queryFn: () => getShopItems(shop.id),
  });

  const { data: items } = useQuery({
    queryKey: ["campaign-items", shop.campaign_id],
    queryFn: () => getCampaignItems(shop.campaign_id),
    enabled: isOpen,
  });

  const createShopItemMutation = useMutation({
    mutationFn: createShopItem,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["shop-items", shop.id],
      });

      queryClient.invalidateQueries({
        queryKey: ["shop-items-count", shop.id],
      });
    },
  });

  const updateShopItemMutation = useMutation({
    mutationFn: updateShopItem,
    onMutate: (data) => {
      setUpdatingShopItemId(data.shopItemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["shop-items", shop.id],
      });

      queryClient.invalidateQueries({
        queryKey: ["shop-items-count", shop.id],
      });
    },
    onSettled: () => {
      setUpdatingShopItemId(null);
    },
  });

  const deleteShopItemMutation = useMutation({
    mutationFn: deleteShopItem,
    onMutate: (shopItemId) => {
      setDeletingShopItemId(shopItemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["shop-items", shop.id],
      });

      queryClient.invalidateQueries({
        queryKey: ["shop-items-count", shop.id],
      });
    },
    onSettled: () => {
      setDeletingShopItemId(null);
    },
  });

  async function handleCreateShopItem(data: CreateShopItemFormData) {
    await createShopItemMutation.mutateAsync({
      campaignId: shop.campaign_id,
      shopId: shop.id,
      item_id: data.item_id,
      price: data.price,
      quantity: data.quantity,
      is_available: data.is_available,
      private_notes: data.private_notes,
    });
  }

  async function handleUpdateShopItem(
    shopItemId: string,
    data: CreateShopItemFormData,
  ) {
    await updateShopItemMutation.mutateAsync({
      shopItemId,
      item_id: data.item_id,
      price: data.price,
      quantity: data.quantity,
      is_available: data.is_available,
      private_notes: data.private_notes,
    });
  }

  function handleDeleteShopItem(shopItemId: string) {
    deleteShopItemMutation.mutate(shopItemId);
  }

  const currentShopItems = shopItems || shopItemsCount || [];
  const unavailableItemIds = currentShopItems.map(
    (shopItem) => shopItem.item_id,
  );

  const inventoryCount = shopItemsCount?.length || 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Package className="mr-2 h-4 w-4" />
          Estoque ({inventoryCount})
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Estoque de {shop.name}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Adicionar item</h3>

            <CreateShopItemForm
              items={items || []}
              unavailableItemIds={unavailableItemIds}
              isSubmitting={createShopItemMutation.isPending}
              onSubmit={handleCreateShopItem}
            />

            {createShopItemMutation.error && (
              <p className="text-sm text-destructive">
                {createShopItemMutation.error.message}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium">Itens da loja</h3>

            <ShopItemList
              shopItems={shopItems}
              isLoading={isLoadingShopItems}
              isError={isShopItemsError}
              deletingShopItemId={deletingShopItemId}
              updatingShopItemId={updatingShopItemId}
              onDeleteShopItem={handleDeleteShopItem}
              onUpdateShopItem={handleUpdateShopItem}
            />

            {updateShopItemMutation.error && (
              <p className="text-sm text-destructive">
                {updateShopItemMutation.error.message}
              </p>
            )}

            {deleteShopItemMutation.error && (
              <p className="text-sm text-destructive">
                {deleteShopItemMutation.error.message}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
