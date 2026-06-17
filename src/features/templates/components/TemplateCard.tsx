import { Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EditTemplateDialog } from "@/features/templates/components/EditTemplateDialog";
import type { CreateTemplateFormData } from "@/features/templates/schemas/templateSchemas";
import {
  templateTypeLabels,
  type Template,
} from "@/features/templates/types/template";

type TemplateCardProps = {
  template: Template;
  isDeleting?: boolean;
  isUpdating?: boolean;
  onDelete: (templateId: string) => void;
  onUpdate: (templateId: string, data: CreateTemplateFormData) => Promise<void>;
};

export function TemplateCard({
  template,
  isDeleting = false,
  isUpdating = false,
  onDelete,
  onUpdate,
}: TemplateCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-base">
          <div className="min-w-0 flex-1">
            <span className="wrap-break-word">{template.name}</span>
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {templateTypeLabels[template.type]}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <EditTemplateDialog
              template={template}
              isUpdating={isUpdating}
              onSubmit={onUpdate}
              trigger={
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isUpdating || isDeleting}
                  aria-label={`Editar template ${template.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              }
            />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isDeleting || isUpdating}
                  aria-label={`Excluir template ${template.name}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir template?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. O template "{template.name}
                    " será removido permanentemente da campanha.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>

                  <AlertDialogAction
                    disabled={isDeleting}
                    onClick={() => onDelete(template.id)}
                  >
                    {isDeleting ? "Excluindo..." : "Excluir"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent>
        {template.fields_json.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum campo customizado.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {template.fields_json.map((field) => (
              <span
                key={field.id}
                className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
              >
                {field.label}
                {field.type === "select" &&
                field.options &&
                field.options.length > 0
                  ? ` (${field.options.length} opções)`
                  : ""}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
