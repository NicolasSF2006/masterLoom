import { ShopCard } from "@/features/shops/components/ShopCard";
import type { CreateShopFormData } from "@/features/shops/schemas/shopSchemas";
import type { Shop } from "@/features/shops/types/shop";
import type { Template } from "@/features/templates/types/template";

type ShopListProps = {
  shops?: Shop[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingShopId: string | null;
  updatingShopId: string | null;
  onDeleteShop: (shopId: string) => void;
  onUpdateShop: (shopId: string, data: CreateShopFormData) => Promise<void>;
};

export function ShopList({
  shops,
  templates,
  isLoading,
  isError,
  deletingShopId,
  updatingShopId,
  onDeleteShop,
  onUpdateShop,
}: ShopListProps) {
  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando lojas...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar as lojas.
      </p>
    );
  }

  if (!shops || shops.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {shops.map((shop) => {
        const template = templates.find(
          (template) => template.id === shop.template_id,
        );

        return (
          <ShopCard
            key={shop.id}
            shop={shop}
            template={template}
            templates={templates}
            isDeleting={deletingShopId === shop.id}
            isUpdating={updatingShopId === shop.id}
            onDelete={onDeleteShop}
            onUpdate={onUpdateShop}
          />
        );
      })}
    </div>
  );
}