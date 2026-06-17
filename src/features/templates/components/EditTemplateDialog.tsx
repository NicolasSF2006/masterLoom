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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TemplateFieldsBuilder } from "@/features/templates/components/TemplateFieldsBuilder";
import {
  createTemplateSchema,
  type CreateTemplateFormData,
} from "@/features/templates/schemas/templateSchemas";
import {
  templateTypeLabels,
  type Template,
  type TemplateType,
} from "@/features/templates/types/template";

const templateTypes = Object.keys(templateTypeLabels) as TemplateType[];

type EditTemplateDialogProps = {
  template: Template;
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (templateId: string, data: CreateTemplateFormData) => Promise<void>;
};

export function EditTemplateDialog({
  template,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditTemplateDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateTemplateFormData>({
    resolver: zodResolver(createTemplateSchema),
    defaultValues: {
      name: template.name,
      type: template.type,
      description: "",
      fields_json: template.fields_json,
    },
  });

  async function handleEditTemplate(data: CreateTemplateFormData) {
    await onSubmit(template.id, {
      ...data,
      description: "",
    });

    setIsOpen(false);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      reset({
        name: template.name,
        type: template.type,
        description: "",
        fields_json: template.fields_json,
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar template</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditTemplate)}>
          <div className="space-y-2">
            <Label htmlFor={`edit-template-name-${template.id}`}>
              Nome do template
            </Label>
            <Input
              id={`edit-template-name-${template.id}`}
              placeholder="Ex: NPC Comerciante"
              {...register("name")}
            />
            {errors.name?.message && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>

            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>

                  <SelectContent>
                    {templateTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {templateTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <TemplateFieldsBuilder
            control={control}
            register={register}
            setValue={setValue}
          />

          <Button className="w-full" disabled={isUpdating} type="submit">
            {isUpdating ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
