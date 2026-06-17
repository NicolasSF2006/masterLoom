import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createTagSchema,
  tagColors,
  type CreateTagFormData,
} from "@/features/tags/schemas/tagSchemas";

type CreateTagFormProps = {
  isSubmitting?: boolean;
  onSubmit: (data: CreateTagFormData) => Promise<void>;
};

export function CreateTagForm({
  isSubmitting = false,
  onSubmit,
}: CreateTagFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateTagFormData>({
    resolver: zodResolver(createTagSchema),
    defaultValues: {
      name: "",
      color: tagColors[0],
    },
  });

  async function handleCreateTag(data: CreateTagFormData) {
    await onSubmit(data);

    reset({
      name: "",
      color: tagColors[0],
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateTag)}>
      <div className="space-y-2">
        <Label htmlFor="tag-name">Nome da tag</Label>
        <Input
          id="tag-name"
          placeholder="Ex: Cidade"
          {...register("name")}
        />
        {errors.name?.message && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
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

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar tag"}
      </Button>
    </form>
  );
}
