import { NpcCard } from "@/features/npcs/components/NpcCard";
import type { CreateNpcFormData } from "@/features/npcs/schemas/npcSchemas";
import type { Npc } from "@/features/npcs/types/npc";
import type { Template } from "@/features/templates/types/template";

type NpcListProps = {
  npcs?: Npc[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingNpcId: string | null;
  updatingNpcId: string | null;
  onDeleteNpc: (npcId: string) => void;
  onUpdateNpc: (npcId: string, data: CreateNpcFormData) => Promise<void>;
};

export function NpcList({
  npcs,
  templates,
  isLoading,
  isError,
  deletingNpcId,
  updatingNpcId,
  onDeleteNpc,
  onUpdateNpc,
}: NpcListProps) {
  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando NPCs...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os NPCs.
      </p>
    );
  }

  if (!npcs || npcs.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {npcs.map((npc) => {
        const template = templates.find(
          (template) => template.id === npc.template_id,
        );

        return (
          <NpcCard
            key={npc.id}
            npc={npc}
            template={template}
            templates={templates}
            isDeleting={deletingNpcId === npc.id}
            isUpdating={updatingNpcId === npc.id}
            onDelete={onDeleteNpc}
            onUpdate={onUpdateNpc}
          />
        );
      })}
    </div>
  );
}
