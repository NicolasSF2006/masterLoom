import { ChevronDown, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { EditCharacterDialog } from "@/features/characters/components/EditCharacterDialog";
import type { CreateCharacterFormData } from "@/features/characters/schemas/characterSchemas";
import type { Character } from "@/features/characters/types/character";
import { EntityTagSelector } from "@/features/tags/components/EntityTagSelector";
import type { Template } from "@/features/templates/types/template";

type CharacterCardProps = {
  character: Character;
  template?: Template;
  templates: Template[];
  isDeleting?: boolean;
  isUpdating?: boolean;
  onDelete: (characterId: string) => void;
  onUpdate: (
    characterId: string,
    data: CreateCharacterFormData,
  ) => Promise<void>;
};

function formatTemplateValue(value: unknown) {
  if (typeof value === "boolean") {
    return value ? "Sim" : "Não";
  }

  if (value === null || value === undefined || value === "") {
    return "Não preenchido";
  }

  return String(value);
}

export function CharacterCard({
  character,
  template,
  templates,
  isDeleting = false,
  isUpdating = false,
  onDelete,
  onUpdate,
}: CharacterCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const templateFields = template?.fields_json || [];
  const isUsingDefaultTemplate = !template;

  const hasTemplateData =
    templateFields.length > 0 &&
    Object.keys(character.template_data_json || {}).length > 0;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3 text-base">
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <ChevronDown
                  className={[
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                    isOpen ? "rotate-180" : "",
                  ].join(" ")}
                />

                <span className="min-w-0 wrap-break-word">
                  {character.name}
                </span>

                {character.is_visible_to_players ? (
                  <Eye className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <EyeOff className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
              </button>
            </CollapsibleTrigger>

            <div className="flex shrink-0 items-center gap-1">
              <EditCharacterDialog
                character={character}
                templates={templates}
                isUpdating={isUpdating}
                onSubmit={onUpdate}
                trigger={
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={isUpdating || isDeleting}
                    aria-label={`Editar personagem ${character.name}`}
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
                    aria-label={`Excluir personagem ${character.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir personagem?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. O personagem "
                      {character.name}" será removido permanentemente da
                      campanha.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>

                    <AlertDialogAction
                      disabled={isDeleting}
                      onClick={() => onDelete(character.id)}
                    >
                      {isDeleting ? "Excluindo..." : "Excluir"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardTitle>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            <EntityTagSelector
              campaignId={character.campaign_id}
              entityType="character"
              entityId={character.id}
            />

            {isUsingDefaultTemplate && (
              <>
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Descrição pública
                  </p>
                  <p className="mt-1 text-sm wrap-break-word">
                    {character.public_description || "Sem descrição pública."}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Notas privadas
                  </p>
                  <p className="mt-1 text-sm wrap-break-word">
                    {character.private_notes || "Sem notas privadas."}
                  </p>
                </div>
              </>
            )}

            {!isUsingDefaultTemplate && hasTemplateData && (
              <div className="space-y-4">
                {templateFields.map((field) => (
                  <div key={field.id} className="space-y-1">
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      {field.label}
                    </p>

                    <p className="text-sm wrap-break-word">
                      {formatTemplateValue(
                        character.template_data_json?.[field.id],
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
