import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createShopItemSchema,
  type CreateShopItemFormData,
} from "@/features/shop-items/schemas/shopItemSchemas";
import type { ShopItemWithItem } from "@/features/shop-items/types/shopItem";

type EditShopItemDialogProps = {
  shopItem: ShopItemWithItem;
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (shopItemId: string, data: CreateShopItemFormData) => Promise<void>;
};

export function EditShopItemDialog({
  shopItem,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditShopItemDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateShopItemFormData>({
    resolver: zodResolver(createShopItemSchema),
    defaultValues: {
      item_id: shopItem.item_id,
      price: shopItem.price || "",
      quantity: shopItem.quantity ?? "",
      is_available: shopItem.is_available,
      private_notes: shopItem.private_notes || "",
    },
  });

  async function handleEditShopItem(data: CreateShopItemFormData) {
    await onSubmit(shopItem.id, {
      ...data,
      item_id: shopItem.item_id,
    });

    setIsOpen(false);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      reset({
        item_id: shopItem.item_id,
        price: shopItem.price || "",
        quantity: shopItem.quantity ?? "",
        is_available: shopItem.is_available,
        private_notes: shopItem.private_notes || "",
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar item da loja</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditShopItem)}>
          <div className="space-y-1">
            <p className="text-sm font-medium">Item</p>
            <p className="text-sm text-muted-foreground wrap-break-word">
              {shopItem.item.name}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`edit-shop-item-price-${shopItem.id}`}>
                Preço
              </Label>
              <Input
                id={`edit-shop-item-price-${shopItem.id}`}
                placeholder="Ex: 25 PO"
                {...register("price")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`edit-shop-item-quantity-${shopItem.id}`}>
                Quantidade
              </Label>
              <Controller
                control={control}
                name="quantity"
                render={({ field }) => (
                  <Input
                    id={`edit-shop-item-quantity-${shopItem.id}`}
                    type="number"
                    min={0}
                    placeholder="Opcional"
                    value={field.value ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      field.onChange(value === "" ? "" : Number(value));
                    }}
                  />
                )}
              />
              {errors.quantity?.message && (
                <p className="text-sm text-destructive">
                  {errors.quantity.message}
                </p>
              )}
            </div>
          </div>

          <Controller
            control={control}
            name="is_available"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Label htmlFor={`edit-shop-item-available-${shopItem.id}`}>
                  Disponível
                </Label>

                <Switch
                  id={`edit-shop-item-available-${shopItem.id}`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </div>
            )}
          />

          <div className="space-y-2">
            <Label htmlFor={`edit-shop-item-private-notes-${shopItem.id}`}>
              Notas privadas
            </Label>
            <Textarea
              id={`edit-shop-item-private-notes-${shopItem.id}`}
              placeholder="Opcional"
              {...register("private_notes")}
            />
          </div>

          <Button className="w-full" disabled={isUpdating} type="submit">
            {isUpdating ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
