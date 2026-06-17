import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createEnemySchema,
  type CreateEnemyFormData,
} from "@/features/enemies/schemas/enemySchemas";
import type { Enemy } from "@/features/enemies/types/enemy";
import { TemplateDynamicFields } from "@/features/templates/components/TemplateDynamicFields";
import type { Template } from "@/features/templates/types/template";

type EditEnemyDialogProps = {
  enemy: Enemy;
  templates: Template[];
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (enemyId: string, data: CreateEnemyFormData) => Promise<void>;
};

export function EditEnemyDialog({
  enemy,
  templates,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditEnemyDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateEnemyFormData>({
    resolver: zodResolver(createEnemySchema),
    defaultValues: {
      template_id: enemy.template_id ?? null,
      name: enemy.name,
      public_description: enemy.public_description || "",
      private_notes: enemy.private_notes || "",
      template_data_json: enemy.template_data_json || {},
      is_visible_to_players: enemy.is_visible_to_players,
    },
  });

  const selectedTemplateId = useWatch({
    control,
    name: "template_id",
  });

  const selectedTemplate = templates.find(
    (template) => template.id === selectedTemplateId,
  );

  const isUsingDefaultTemplate = !selectedTemplate;

  async function handleEditEnemy(data: CreateEnemyFormData) {
    await onSubmit(enemy.id, {
      template_id: data.template_id ?? null,
      name: data.name,
      public_description: selectedTemplate ? "" : data.public_description,
      private_notes: selectedTemplate ? "" : data.private_notes,
      template_data_json: data.template_data_json || {},
      is_visible_to_players: data.is_visible_to_players,
    });

    setIsOpen(false);
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open);

    if (open) {
      reset({
        template_id: enemy.template_id ?? null,
        name: enemy.name,
        public_description: enemy.public_description || "",
        private_notes: enemy.private_notes || "",
        template_data_json: enemy.template_data_json || {},
        is_visible_to_players: enemy.is_visible_to_players,
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar inimigo</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditEnemy)}>
          <div className="space-y-2">
            <Label>Template</Label>

            <Controller
              control={control}
              name="template_id"
              render={({ field }) => (
                <Select
                  value={field.value || "none"}
                  onValueChange={(value) => {
                    const nextTemplateId = value === "none" ? null : value;

                    field.onChange(nextTemplateId);

                    setValue("template_data_json", {}, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });

                    setValue("public_description", "");
                    setValue("private_notes", "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um template" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="none">Template padrão</SelectItem>

                    {templates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`edit-enemy-name-${enemy.id}`}>
              Nome do inimigo
            </Label>
            <Input
              id={`edit-enemy-name-${enemy.id}`}
              placeholder="Ex: Goblin saqueador"
              {...register("name")}
            />
            {errors.name?.message && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {isUsingDefaultTemplate && (
            <>
              <div className="space-y-2">
                <Label htmlFor={`edit-enemy-public-description-${enemy.id}`}>
                  Descrição pública
                </Label>
                <Textarea
                  id={`edit-enemy-public-description-${enemy.id}`}
                  placeholder="Opcional"
                  {...register("public_description")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`edit-enemy-private-notes-${enemy.id}`}>
                  Notas privadas
                </Label>
                <Textarea
                  id={`edit-enemy-private-notes-${enemy.id}`}
                  placeholder="Opcional"
                  {...register("private_notes")}
                />
              </div>
            </>
          )}

          {selectedTemplate && (
            <TemplateDynamicFields
              fields={selectedTemplate.fields_json}
              control={control}
            />
          )}

          <Controller
            control={control}
            name="is_visible_to_players"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Label htmlFor={`edit-enemy-visible-${enemy.id}`}>
                  Visível para jogadores
                </Label>

                <Switch
                  id={`edit-enemy-visible-${enemy.id}`}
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
