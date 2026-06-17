import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
  createCharacterSchema,
  type CreateCharacterFormData,
} from "@/features/characters/schemas/characterSchemas";
import { TemplateDynamicFields } from "@/features/templates/components/TemplateDynamicFields";
import type { Template } from "@/features/templates/types/template";

type CreateCharacterFormProps = {
  templates: Template[];
  isSubmitting?: boolean;
  onSubmit: (data: CreateCharacterFormData) => Promise<void>;
};

export function CreateCharacterForm({
  templates,
  isSubmitting = false,
  onSubmit,
}: CreateCharacterFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateCharacterFormData>({
    resolver: zodResolver(createCharacterSchema),
    defaultValues: {
      template_id: null,
      name: "",
      public_description: "",
      private_notes: "",
      template_data_json: {},
      is_visible_to_players: true,
    },
  });

  const selectedTemplateId = useWatch({
    control,
    name: "template_id",
  });

  const selectedTemplate = templates.find(
    (template) => template.id === selectedTemplateId,
  );

  async function handleCreateCharacter(data: CreateCharacterFormData) {
    await onSubmit(data);

    reset({
      template_id: null,
      name: "",
      public_description: "",
      private_notes: "",
      template_data_json: {},
      is_visible_to_players: true,
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateCharacter)}>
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
                setValue("template_data_json", {});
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
        <Label htmlFor="character-name">Nome do personagem</Label>
        <Input
          id="character-name"
          placeholder="Ex: Arannis"
          {...register("name")}
        />
        {errors.name?.message && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="character-public-description">Descrição pública</Label>
        <Textarea
          id="character-public-description"
          placeholder="Opcional"
          {...register("public_description")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="character-private-notes">Notas privadas</Label>
        <Textarea
          id="character-private-notes"
          placeholder="Opcional"
          {...register("private_notes")}
        />
      </div>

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
            <Label htmlFor="character-visible">Visível para jogadores</Label>

            <Switch
              id="character-visible"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar personagem"}
      </Button>
    </form>
  );
}
