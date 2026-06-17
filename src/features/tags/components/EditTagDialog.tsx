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
import {
  createTagSchema,
  tagColors,
  type CreateTagFormData,
} from "@/features/tags/schemas/tagSchemas";
import type { Tag } from "@/features/tags/types/tag";

type EditTagDialogProps = {
  tag: Tag;
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (tagId: string, data: CreateTagFormData) => Promise<void>;
};

export function EditTagDialog({
  tag,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditTagDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateTagFormData>({
    resolver: zodResolver(createTagSchema),
    defaultValues: {
      name: tag.name,
      color: tag.color,
    },
  });

  async function handleEditTag(data: CreateTagFormData) {
    await onSubmit(tag.id, data);
    setIsOpen(false);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      reset({
        name: tag.name,
        color: tag.color,
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar tag</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditTag)}>
          <div className="space-y-2">
            <Label htmlFor={`edit-tag-name-${tag.id}`}>Nome da tag</Label>
            <Input
              id={`edit-tag-name-${tag.id}`}
              placeholder="Ex: Cidade"
              {...register("name")}
            />
            {errors.name?.message && (
              <p className="text-sm text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <div className="space-y-2">
                <Label>Cor</Label>

                <div className="flex flex-wrap gap-2">
                  {tagColors.map((color) => {
                    const isSelected = field.value === color;

                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => field.onChange(color)}
                        className={[
                          "h-8 w-8 rounded-full border transition-transform",
                          isSelected
                            ? "scale-110 border-foreground"
                            : "border-border",
                        ].join(" ")}
                        style={{ backgroundColor: color }}
                        aria-label={`Selecionar cor ${color}`}
                      />
                    );
                  })}
                </div>

                {errors.color?.message && (
                  <p className="text-sm text-destructive">
                    {errors.color.message}
                  </p>
                )}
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
