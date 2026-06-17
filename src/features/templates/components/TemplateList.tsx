import { TemplateCard } from "@/features/templates/components/TemplateCard";
import type { CreateTemplateFormData } from "@/features/templates/schemas/templateSchemas";
import type { Template } from "@/features/templates/types/template";

type TemplateListProps = {
  templates?: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingTemplateId: string | null;
  updatingTemplateId: string | null;
  onDeleteTemplate: (templateId: string) => void;
  onUpdateTemplate: (
    templateId: string,
    data: CreateTemplateFormData,
  ) => Promise<void>;
};

export function TemplateList({
  templates,
  isLoading,
  isError,
  deletingTemplateId,
  updatingTemplateId,
  onDeleteTemplate,
  onUpdateTemplate,
}: TemplateListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Carregando templates...</p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os templates.
      </p>
    );
  }

  if (!templates || templates.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          isDeleting={deletingTemplateId === template.id}
          isUpdating={updatingTemplateId === template.id}
          onDelete={onDeleteTemplate}
          onUpdate={onUpdateTemplate}
        />
      ))}
    </div>
  );
}
