import { TagCard } from "@/features/tags/components/TagCard";
import type { CreateTagFormData } from "@/features/tags/schemas/tagSchemas";
import type { Tag } from "@/features/tags/types/tag";

type TagListProps = {
  tags?: Tag[];
  isLoading: boolean;
  isError: boolean;
  deletingTagId: string | null;
  updatingTagId: string | null;
  onDeleteTag: (tagId: string) => void;
  onUpdateTag: (tagId: string, data: CreateTagFormData) => Promise<void>;
};

export function TagList({
  tags,
  isLoading,
  isError,
  deletingTagId,
  updatingTagId,
  onDeleteTag,
  onUpdateTag,
}: TagListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">
        Carregando tags...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar as tags.
      </p>
    );
  }

  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tags.map((tag) => (
        <TagCard
          key={tag.id}
          tag={tag}
          isDeleting={deletingTagId === tag.id}
          isUpdating={updatingTagId === tag.id}
          onDelete={onDeleteTag}
          onUpdate={onUpdateTag}
        />
      ))}
    </div>
  );
}
