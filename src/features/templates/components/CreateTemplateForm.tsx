import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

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
import { TemplateFieldsBuilder } from "@/features/templates/components/TemplateFieldsBuilder";
import {
  createTemplateSchema,
  type CreateTemplateFormData,
} from "@/features/templates/schemas/templateSchemas";
import {
  templateTypeLabels,
  type TemplateType,
} from "@/features/templates/types/template";

const templateTypes = Object.keys(templateTypeLabels) as TemplateType[];

type CreateTemplateFormProps = {
  isSubmitting?: boolean;
  onSubmit: (data: CreateTemplateFormData) => Promise<void>;
};

export function CreateTemplateForm({
  isSubmitting = false,
  onSubmit,
}: CreateTemplateFormProps) {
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
      name: "",
      type: "npc",
      description: "",
      fields_json: [],
    },
  });

  async function handleCreateTemplate(data: CreateTemplateFormData) {
    await onSubmit({
      ...data,
      description: "",
    });

    reset({
      name: "",
      type: "npc",
      description: "",
      fields_json: [],
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateTemplate)}>
      <div className="space-y-2">
        <Label htmlFor="template-name">Nome do template</Label>
        <Input
          id="template-name"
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

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar template"}
      </Button>
    </form>
  );
}
