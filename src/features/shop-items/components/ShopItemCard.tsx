import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { EditShopItemDialog } from "@/features/shop-items/components/EditShopItemDialog";
import type { CreateShopItemFormData } from "@/features/shop-items/schemas/shopItemSchemas";
import type { ShopItemWithItem } from "@/features/shop-items/types/shopItem";

type ShopItemCardProps = {
  shopItem: ShopItemWithItem;
  isDeleting?: boolean;
  isUpdating?: boolean;
  onDelete: (shopItemId: string) => void;
  onUpdate: (shopItemId: string, data: CreateShopItemFormData) => Promise<void>;
};

export function ShopItemCard({
  shopItem,
  isDeleting = false,
  isUpdating = false,
  onDelete,
  onUpdate,
}: ShopItemCardProps) {
  return (
    <div className="rounded-md border p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <p className="font-medium wrap-break-word">{shopItem.item.name}</p>

            {shopItem.is_available ? (
              <Eye className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <EyeOff className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>Preço: {shopItem.price || "Não informado"}</span>
            <span>
              Quantidade:{" "}
              {shopItem.quantity === null ? "Não informada" : shopItem.quantity}
            </span>
          </div>

          {shopItem.private_notes && (
            <p className="text-sm text-muted-foreground wrap-break-word">
              {shopItem.private_notes}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <EditShopItemDialog
            shopItem={shopItem}
            isUpdating={isUpdating}
            onSubmit={onUpdate}
            trigger={
              <Button
                size="icon"
                variant="ghost"
                disabled={isUpdating || isDeleting}
                aria-label={`Editar item ${shopItem.item.name}`}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                disabled={isDeleting || isUpdating}
                aria-label={`Remover item ${shopItem.item.name} da loja`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remover item da loja?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação remove "{shopItem.item.name}" do estoque desta loja.
                  O item continuará existindo na campanha.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>

                <AlertDialogAction
                  disabled={isDeleting}
                  onClick={() => onDelete(shopItem.id)}
                >
                  {isDeleting ? "Removendo..." : "Remover"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
