import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createNoteSchema,
  type CreateNoteFormData,
} from "@/features/notes/schemas/noteSchemas";

type CreateNoteFormProps = {
  isSubmitting?: boolean;
  onSubmit: (data: CreateNoteFormData) => Promise<void>;
};

export function CreateNoteForm({
  isSubmitting = false,
  onSubmit,
}: CreateNoteFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateNoteFormData>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: {
      title: "",
      content: "",
      is_visible_to_players: true,
    },
  });

  async function handleCreateNote(data: CreateNoteFormData) {
    await onSubmit(data);

    reset({
      title: "",
      content: "",
      is_visible_to_players: true,
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateNote)}>
      <div className="space-y-2">
        <Label htmlFor="note-title">Título</Label>
        <Input
          id="note-title"
          placeholder="Ex: Rumores da cidade"
          {...register("title")}
        />
        {errors.title?.message && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="note-content">Conteúdo</Label>
        <Textarea
          id="note-content"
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
            <Label htmlFor="note-visible">Visível para jogadores</Label>

            <Switch
              id="note-visible"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar nota"}
      </Button>
    </form>
  );
}
