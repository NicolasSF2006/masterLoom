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
  createShopSchema,
  type CreateShopFormData,
} from "@/features/shops/schemas/shopSchemas";
import { TemplateDynamicFields } from "@/features/templates/components/TemplateDynamicFields";
import type { Template } from "@/features/templates/types/template";

type CreateShopFormProps = {
  templates: Template[];
  isSubmitting?: boolean;
  onSubmit: (data: CreateShopFormData) => Promise<void>;
};

export function CreateShopForm({
  templates,
  isSubmitting = false,
  onSubmit,
}: CreateShopFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateShopFormData>({
    resolver: zodResolver(createShopSchema),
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

  const isUsingDefaultTemplate = !selectedTemplate;

  async function handleCreateShop(data: CreateShopFormData) {
    await onSubmit({
      ...data,
      public_description: selectedTemplate ? "" : data.public_description,
      private_notes: selectedTemplate ? "" : data.private_notes,
    });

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
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateShop)}>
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
        <Label htmlFor="shop-name">Nome da loja</Label>
        <Input
          id="shop-name"
          placeholder="Ex: O Martelo Enferrujado"
          {...register("name")}
        />
        {errors.name?.message && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      {isUsingDefaultTemplate && (
        <>
          <div className="space-y-2">
            <Label htmlFor="shop-public-description">Descrição pública</Label>
            <Textarea
              id="shop-public-description"
              placeholder="Opcional"
              {...register("public_description")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shop-private-notes">Notas privadas</Label>
            <Textarea
              id="shop-private-notes"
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
            <Label htmlFor="shop-visible">Visível para jogadores</Label>

            <Switch
              id="shop-visible"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar loja"}
      </Button>
    </form>
  );
}
