import { CharacterCard } from "@/features/characters/components/CharacterCard";
import type { CreateCharacterFormData } from "@/features/characters/schemas/characterSchemas";
import type { Character } from "@/features/characters/types/character";
import type { Template } from "@/features/templates/types/template";

type CharacterListProps = {
  characters?: Character[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingCharacterId: string | null;
  updatingCharacterId: string | null;
  onDeleteCharacter: (characterId: string) => void;
  onUpdateCharacter: (
    characterId: string,
    data: CreateCharacterFormData,
  ) => Promise<void>;
};

export function CharacterList({
  characters,
  templates,
  isLoading,
  isError,
  deletingCharacterId,
  updatingCharacterId,
  onDeleteCharacter,
  onUpdateCharacter,
}: CharacterListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Carregando personagens...</p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os personagens.
      </p>
    );
  }

  if (!characters || characters.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {characters.map((character) => {
        const template = templates.find(
          (template) => template.id === character.template_id,
        );

        return (
          <CharacterCard
            key={character.id}
            character={character}
            template={template}
            templates={templates}
            isDeleting={deletingCharacterId === character.id}
            isUpdating={updatingCharacterId === character.id}
            onDelete={onDeleteCharacter}
            onUpdate={onUpdateCharacter}
          />
        );
      })}
    </div>
  );
}
