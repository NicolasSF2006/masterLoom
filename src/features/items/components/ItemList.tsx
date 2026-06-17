import { ItemCard } from "@/features/items/components/ItemCard";
import type { CreateItemFormData } from "@/features/items/schemas/itemSchemas";
import type { Item } from "@/features/items/types/item";
import type { Template } from "@/features/templates/types/template";

type ItemListProps = {
  items?: Item[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingItemId: string | null;
  updatingItemId: string | null;
  onDeleteItem: (itemId: string) => void;
  onUpdateItem: (itemId: string, data: CreateItemFormData) => Promise<void>;
};

export function ItemList({
  items,
  templates,
  isLoading,
  isError,
  deletingItemId,
  updatingItemId,
  onDeleteItem,
  onUpdateItem,
}: ItemListProps) {
  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando itens...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os itens.
      </p>
    );
  }

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => {
        const template = templates.find(
          (template) => template.id === item.template_id,
        );

        return (
          <ItemCard
            key={item.id}
            item={item}
            template={template}
            templates={templates}
            isDeleting={deletingItemId === item.id}
            isUpdating={updatingItemId === item.id}
            onDelete={onDeleteItem}
            onUpdate={onUpdateItem}
          />
        );
      })}
    </div>
  );
}
