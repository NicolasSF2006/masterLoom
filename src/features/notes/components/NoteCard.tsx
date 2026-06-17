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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EditNoteDialog } from "@/features/notes/components/EditNoteDialog";
import type { CreateNoteFormData } from "@/features/notes/schemas/noteSchemas";
import type { CampaignNote } from "@/features/notes/types/note";
import { EntityTagSelector } from "@/features/tags/components/EntityTagSelector";

type NoteCardProps = {
  note: CampaignNote;
  isDeleting?: boolean;
  isUpdating?: boolean;
  onDelete: (noteId: string) => void;
  onUpdate: (noteId: string, data: CreateNoteFormData) => Promise<void>;
};

export function NoteCard({
  note,
  isDeleting = false,
  isUpdating = false,
  onDelete,
  onUpdate,
}: NoteCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-base">
          <div className="min-w-0 flex-1">
            <span className="wrap-break-word">{note.title}</span>

            {note.is_visible_to_players ? (
              <Eye className="ml-2 inline h-4 w-4 text-muted-foreground" />
            ) : (
              <EyeOff className="ml-2 inline h-4 w-4 text-muted-foreground" />
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <EditNoteDialog
              note={note}
              isUpdating={isUpdating}
              onSubmit={onUpdate}
              trigger={
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isUpdating || isDeleting}
                  aria-label={`Editar nota ${note.title}`}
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
                  aria-label={`Excluir nota ${note.title}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir nota?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. A nota "{note.title}" será
                    removida permanentemente da campanha.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>

                  <AlertDialogAction
                    disabled={isDeleting}
                    onClick={() => onDelete(note.id)}
                  >
                    {isDeleting ? "Excluindo..." : "Excluir"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <EntityTagSelector
          campaignId={note.campaign_id}
          entityType="note"
          entityId={note.id}
        />

        <p className="whitespace-pre-wrap wrap-break-word text-sm">
          {note.content || "Sem conteúdo."}
        </p>
      </CardContent>
    </Card>
  );
}
