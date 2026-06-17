import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Item } from "@/features/items/types/item";
import {
  createShopItemSchema,
  type CreateShopItemFormData,
} from "@/features/shop-items/schemas/shopItemSchemas";

type CreateShopItemFormProps = {
  items: Item[];
  unavailableItemIds: string[];
  isSubmitting?: boolean;
  onSubmit: (data: CreateShopItemFormData) => Promise<void>;
};

export function CreateShopItemForm({
  items,
  unavailableItemIds,
  isSubmitting = false,
  onSubmit,
}: CreateShopItemFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateShopItemFormData>({
    resolver: zodResolver(createShopItemSchema),
    defaultValues: {
      item_id: "",
      price: "",
      quantity: "",
      is_available: true,
      private_notes: "",
    },
  });

  const availableItems = items.filter(
    (item) => !unavailableItemIds.includes(item.id),
  );

  async function handleCreateShopItem(data: CreateShopItemFormData) {
    await onSubmit(data);

    reset({
      item_id: "",
      price: "",
      quantity: "",
      is_available: true,
      private_notes: "",
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateShopItem)}>
      <div className="space-y-2">
        <Label>Item</Label>

        <Controller
          control={control}
          name="item_id"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um item" />
              </SelectTrigger>

              <SelectContent>
                {availableItems.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />

        {errors.item_id?.message && (
          <p className="text-sm text-destructive">{errors.item_id.message}</p>
        )}

        {availableItems.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Todos os itens já foram adicionados a esta loja.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="shop-item-price">Preço</Label>
          <Input
            id="shop-item-price"
            placeholder="Ex: 25 PO"
            {...register("price")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shop-item-quantity">Quantidade</Label>
          <Controller
            control={control}
            name="quantity"
            render={({ field }) => (
              <Input
                id="shop-item-quantity"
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
            <Label htmlFor="shop-item-available">Disponível</Label>

            <Switch
              id="shop-item-available"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <div className="space-y-2">
        <Label htmlFor="shop-item-private-notes">Notas privadas</Label>
        <Textarea
          id="shop-item-private-notes"
          placeholder="Opcional"
          {...register("private_notes")}
        />
      </div>

      <Button
        className="w-full"
        disabled={isSubmitting || availableItems.length === 0}
        type="submit"
      >
        {isSubmitting ? "Adicionando..." : "Adicionar item"}
      </Button>
    </form>
  );
}
