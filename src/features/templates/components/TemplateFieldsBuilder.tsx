import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";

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
import type { CreateTemplateFormData } from "@/features/templates/schemas/templateSchemas";
import {
  templateFieldTypeLabels,
  type TemplateField,
  type TemplateFieldType,
} from "@/features/templates/types/template";

const fieldTypes = Object.keys(templateFieldTypeLabels) as TemplateFieldType[];

type TemplateFieldsBuilderProps = {
  control: Control<CreateTemplateFormData>;
  register: UseFormRegister<CreateTemplateFormData>;
  setValue: UseFormSetValue<CreateTemplateFormData>;
};

type SortableFieldItemProps = {
  field: TemplateField & { id: string };
  index: number;
  control: Control<CreateTemplateFormData>;
  register: UseFormRegister<CreateTemplateFormData>;
  watchedFields: CreateTemplateFormData["fields_json"];
  onRemoveField: (index: number) => void;
  onAddOption: (fieldIndex: number) => void;
  onRemoveOption: (fieldIndex: number, optionIndex: number) => void;
  onChangeFieldType: (fieldIndex: number, value: string) => void;
};

function SortableFieldItem({
  field,
  index,
  control,
  register,
  watchedFields,
  onRemoveField,
  onAddOption,
  onRemoveOption,
  onChangeFieldType,
}: SortableFieldItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const currentType = watchedFields?.[index]?.type;
  const currentOptions = watchedFields?.[index]?.options || [];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        "space-y-3 rounded-md border p-3 bg-background",
        isDragging ? "opacity-70" : "",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          className="mt-8 cursor-grab text-muted-foreground active:cursor-grabbing"
          aria-label="Reordenar campo"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="grid flex-1 gap-3 md:grid-cols-[1fr_160px]">
          <div className="space-y-2">
            <Label htmlFor={`template-field-label-${field.id}`}>
              Nome do campo
            </Label>
            <Input
              id={`template-field-label-${field.id}`}
              placeholder="Ex: Vida"
              {...register(`fields_json.${index}.label`)}
            />
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>

            <Controller
              control={control}
              name={`fields_json.${index}.type`}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => onChangeFieldType(index, value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>

                  <SelectContent>
                    {fieldTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {templateFieldTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => onRemoveField(index)}
          aria-label="Remover campo"
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

      {currentType === "select" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Label>Opções da seleção</Label>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onAddOption(index)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Opção
            </Button>
          </div>

          {currentOptions.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhuma opção cadastrada.
            </p>
          )}

          <div className="space-y-2">
            {currentOptions.map((_option, optionIndex) => (
              <div
                key={`${field.id}-option-${optionIndex}`}
                className="flex items-center gap-2"
              >
                <Controller
                  control={control}
                  name={`fields_json.${index}.options.${optionIndex}`}
                  render={({ field }) => (
                    <Input
                      placeholder={`Opção ${optionIndex + 1}`}
                      value={field.value || ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  )}
                />

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => onRemoveOption(index, optionIndex)}
                  aria-label="Remover opção"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TemplateFieldsBuilder({
  control,
  register,
  setValue,
}: TemplateFieldsBuilderProps) {
  const { append, fields, remove, move } = useFieldArray({
    control,
    name: "fields_json",
  });

  const watchedFields = useWatch({
    control,
    name: "fields_json",
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  function handleAddField() {
    append({
      id: crypto.randomUUID(),
      label: "",
      type: "text",
      options: [],
    });
  }

  function handleAddOption(fieldIndex: number) {
    const currentOptions = watchedFields?.[fieldIndex]?.options || [];

    setValue(`fields_json.${fieldIndex}.options`, [...currentOptions, ""], {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleRemoveOption(fieldIndex: number, optionIndex: number) {
    const currentOptions = watchedFields?.[fieldIndex]?.options || [];

    const nextOptions = currentOptions.filter(
      (_option, index) => index !== optionIndex,
    );

    setValue(`fields_json.${fieldIndex}.options`, nextOptions, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleChangeFieldType(fieldIndex: number, value: string) {
    const nextType = value as TemplateFieldType;

    setValue(`fields_json.${fieldIndex}.type`, nextType, {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (nextType === "select") {
      const currentOptions = watchedFields?.[fieldIndex]?.options || [];

      setValue(
        `fields_json.${fieldIndex}.options`,
        currentOptions.length > 0 ? currentOptions : [""],
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );

      return;
    }

    setValue(`fields_json.${fieldIndex}.options`, [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = fields.findIndex((field) => field.id === active.id);
    const newIndex = fields.findIndex((field) => field.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    move(oldIndex, newIndex);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Label>Campos do template</Label>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleAddField}
        >
          <Plus className="mr-2 h-4 w-4" />
          Campo
        </Button>
      </div>

      {fields.length === 0 && (
        <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
          Nenhum campo customizado criado ainda.
        </div>
      )}

      {fields.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {fields.map((field, index) => (
                <SortableFieldItem
                  key={field.id}
                  field={field as TemplateField & { id: string }}
                  index={index}
                  control={control}
                  register={register}
                  watchedFields={watchedFields || []}
                  onRemoveField={remove}
                  onAddOption={handleAddOption}
                  onRemoveOption={handleRemoveOption}
                  onChangeFieldType={handleChangeFieldType}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
