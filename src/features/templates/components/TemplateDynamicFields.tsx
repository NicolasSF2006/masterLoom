import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { TemplateField } from "@/features/templates/types/template";

type TemplateDynamicFieldsProps<TFormData extends FieldValues> = {
  fields: TemplateField[];
  control: Control<TFormData>;
};

export function TemplateDynamicFields<TFormData extends FieldValues>({
  fields,
  control,
}: TemplateDynamicFieldsProps<TFormData>) {
  if (fields.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const fieldName = `template_data_json.${field.id}` as Path<TFormData>;

        if (field.type === "textarea") {
          return (
            <Controller
              key={field.id}
              control={control}
              name={fieldName}
              render={({ field: formField }) => (
                <div className="space-y-2">
                  <Label>{field.label}</Label>
                  <Textarea
                    value={String(formField.value || "")}
                    onChange={formField.onChange}
                    placeholder={field.label}
                  />
                </div>
              )}
            />
          );
        }

        if (field.type === "number") {
          return (
            <Controller
              key={field.id}
              control={control}
              name={fieldName}
              render={({ field: formField }) => (
                <div className="space-y-2">
                  <Label>{field.label}</Label>
                  <Input
                    type="number"
                    value={
                      formField.value === undefined || formField.value === null
                        ? ""
                        : Number(formField.value)
                    }
                    onChange={(event) => {
                      const value = event.target.value;

                      formField.onChange(value === "" ? "" : Number(value));
                    }}
                    placeholder={field.label}
                  />
                </div>
              )}
            />
          );
        }

        if (field.type === "checkbox") {
          return (
            <Controller
              key={field.id}
              control={control}
              name={fieldName}
              render={({ field: formField }) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={Boolean(formField.value)}
                    onCheckedChange={(checked) =>
                      formField.onChange(Boolean(checked))
                    }
                  />
                  <Label>{field.label}</Label>
                </div>
              )}
            />
          );
        }

        if (field.type === "select") {
          return (
            <Controller
              key={field.id}
              control={control}
              name={fieldName}
              render={({ field: formField }) => (
                <div className="space-y-2">
                  <Label>{field.label}</Label>

                  <Select
                    value={String(formField.value || "")}
                    onValueChange={formField.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma opção" />
                    </SelectTrigger>

                    <SelectContent>
                      {(field.options || []).map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            />
          );
        }

        return (
          <Controller
            key={field.id}
            control={control}
            name={fieldName}
            render={({ field: formField }) => (
              <div className="space-y-2">
                <Label>{field.label}</Label>
                <Input
                  value={String(formField.value || "")}
                  onChange={formField.onChange}
                  placeholder={field.label}
                />
              </div>
            )}
          />
        );
      })}
    </div>
  );
}
