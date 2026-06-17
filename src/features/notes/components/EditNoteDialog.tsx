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
  createNoteSchema,
  type CreateNoteFormData,
} from "@/features/notes/schemas/noteSchemas";
import type { CampaignNote } from "@/features/notes/types/note";

type EditNoteDialogProps = {
  note: CampaignNote;
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (noteId: string, data: CreateNoteFormData) => Promise<void>;
};

export function EditNoteDialog({
  note,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditNoteDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateNoteFormData>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: {
      title: note.title,
      content: note.content || "",
      is_visible_to_players: note.is_visible_to_players,
    },
  });

  async function handleEditNote(data: CreateNoteFormData) {
    await onSubmit(note.id, {
      title: data.title,
      content: data.content,
      is_visible_to_players: data.is_visible_to_players,
    });

    setIsOpen(false);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      reset({
        title: note.title,
        content: note.content || "",
        is_visible_to_players: note.is_visible_to_players,
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar nota</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditNote)}>
          <div className="space-y-2">
            <Label htmlFor={`edit-note-title-${note.id}`}>Título</Label>
            <Input
              id={`edit-note-title-${note.id}`}
              placeholder="Ex: Rumores da cidade"
              {...register("title")}
            />
            {errors.title?.message && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`edit-note-content-${note.id}`}>Conteúdo</Label>
            <Textarea
              id={`edit-note-content-${note.id}`}
              placeholder="Opcional"
              rows={8}
              {...register("content")}
            />
          </div>

          <Controller
            control={control}
            name="is_visible_to_players"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Label htmlFor={`edit-note-visible-${note.id}`}>
                  Visível para jogadores
                </Label>

                <Switch
                  id={`edit-note-visible-${note.id}`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </div>
            )}
          />

          <Button className="w-full" disabled={isUpdating} type="submit">
            {isUpdating ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
