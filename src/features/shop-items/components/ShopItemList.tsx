import { ShopItemCard } from "@/features/shop-items/components/ShopItemCard";
import type { CreateShopItemFormData } from "@/features/shop-items/schemas/shopItemSchemas";
import type { ShopItemWithItem } from "@/features/shop-items/types/shopItem";

type ShopItemListProps = {
  shopItems?: ShopItemWithItem[];
  isLoading: boolean;
  isError: boolean;
  deletingShopItemId: string | null;
  updatingShopItemId: string | null;
  onDeleteShopItem: (shopItemId: string) => void;
  onUpdateShopItem: (
    shopItemId: string,
    data: CreateShopItemFormData,
  ) => Promise<void>;
};

export function ShopItemList({
  shopItems,
  isLoading,
  isError,
  deletingShopItemId,
  updatingShopItemId,
  onDeleteShopItem,
  onUpdateShopItem,
}: ShopItemListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Carregando estoque...</p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar o estoque.
      </p>
    );
  }

  if (!shopItems || shopItems.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum item adicionado ao estoque.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {shopItems.map((shopItem) => (
        <ShopItemCard
          key={shopItem.id}
          shopItem={shopItem}
          isDeleting={deletingShopItemId === shopItem.id}
          isUpdating={updatingShopItemId === shopItem.id}
          onDelete={onDeleteShopItem}
          onUpdate={onUpdateShopItem}
        />
      ))}
    </div>
  );
}
