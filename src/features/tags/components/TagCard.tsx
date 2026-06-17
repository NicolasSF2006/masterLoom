import { Pencil, Trash2 } from "lucide-react";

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
import { Card, CardContent } from "@/components/ui/card";
import { EditTagDialog } from "@/features/tags/components/EditTagDialog";
import type { CreateTagFormData } from "@/features/tags/schemas/tagSchemas";
import type { Tag } from "@/features/tags/types/tag";

type TagCardProps = {
  tag: Tag;
  isDeleting?: boolean;
  isUpdating?: boolean;
  onDelete: (tagId: string) => void;
  onUpdate: (tagId: string, data: CreateTagFormData) => Promise<void>;
};

export function TagCard({
  tag,
  isDeleting = false,
  isUpdating = false,
  onDelete,
  onUpdate,
}: TagCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="h-4 w-4 shrink-0 rounded-full border"
            style={{ backgroundColor: tag.color }}
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="font-medium wrap-break-word">{tag.name}</p>
            <p className="text-xs text-muted-foreground">{tag.color}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <EditTagDialog
            tag={tag}
            isUpdating={isUpdating}
            onSubmit={onUpdate}
            trigger={
              <Button
                size="icon"
                variant="ghost"
                disabled={isUpdating || isDeleting}
                aria-label={`Editar tag ${tag.name}`}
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
                aria-label={`Excluir tag ${tag.name}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir tag?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. A tag "{tag.name}" será
                  removida e deixará de aparecer nos conteúdos vinculados.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>

                <AlertDialogAction
                  disabled={isDeleting}
                  onClick={() => onDelete(tag.id)}
                >
                  {isDeleting ? "Excluindo..." : "Excluir"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
