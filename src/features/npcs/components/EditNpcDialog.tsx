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
  createNpcSchema,
  type CreateNpcFormData,
} from "@/features/npcs/schemas/npcSchemas";
import type { Npc } from "@/features/npcs/types/npc";
import { TemplateDynamicFields } from "@/features/templates/components/TemplateDynamicFields";
import type { Template } from "@/features/templates/types/template";

type EditNpcDialogProps = {
  npc: Npc;
  templates: Template[];
  isUpdating?: boolean;
  trigger: React.ReactNode;
  onSubmit: (npcId: string, data: CreateNpcFormData) => Promise<void>;
};

export function EditNpcDialog({
  npc,
  templates,
  isUpdating = false,
  trigger,
  onSubmit,
}: EditNpcDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateNpcFormData>({
    resolver: zodResolver(createNpcSchema),
    defaultValues: {
      template_id: npc.template_id ?? null,
      name: npc.name,
      public_description: npc.public_description || "",
      private_notes: npc.private_notes || "",
      template_data_json: npc.template_data_json || {},
      is_visible_to_players: npc.is_visible_to_players,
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

  async function handleEditNpc(data: CreateNpcFormData) {
    await onSubmit(npc.id, {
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
        template_id: npc.template_id ?? null,
        name: npc.name,
        public_description: npc.public_description || "",
        private_notes: npc.private_notes || "",
        template_data_json: npc.template_data_json || {},
        is_visible_to_players: npc.is_visible_to_players,
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar NPC</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(handleEditNpc)}>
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

                    setValue(
                      "template_data_json",
                      {},
                      {
                        shouldDirty: true,
                        shouldValidate: true,
                      },
                    );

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
            <Label htmlFor={`edit-npc-name-${npc.id}`}>Nome do NPC</Label>
            <Input
              id={`edit-npc-name-${npc.id}`}
              placeholder="Ex: Kael, o Mercador"
              {...register("name")}
            />
            {errors.name?.message && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {isUsingDefaultTemplate && (
            <>
              <div className="space-y-2">
                <Label htmlFor={`edit-npc-public-description-${npc.id}`}>
                  Descrição pública
                </Label>
                <Textarea
                  id={`edit-npc-public-description-${npc.id}`}
                  placeholder="Opcional"
                  {...register("public_description")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`edit-npc-private-notes-${npc.id}`}>
                  Anotações privadas
                </Label>
                <Textarea
                  id={`edit-npc-private-notes-${npc.id}`}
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
                <Label htmlFor={`edit-npc-visible-${npc.id}`}>
                  Visível para jogadores
                </Label>

                <Switch
                  id={`edit-npc-visible-${npc.id}`}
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
