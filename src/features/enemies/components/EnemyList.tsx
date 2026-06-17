import { EnemyCard } from "@/features/enemies/components/EnemyCard";
import type { CreateEnemyFormData } from "@/features/enemies/schemas/enemySchemas";
import type { Enemy } from "@/features/enemies/types/enemy";
import type { Template } from "@/features/templates/types/template";

type EnemyListProps = {
  enemies?: Enemy[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingEnemyId: string | null;
  updatingEnemyId: string | null;
  onDeleteEnemy: (enemyId: string) => void;
  onUpdateEnemy: (enemyId: string, data: CreateEnemyFormData) => Promise<void>;
};

export function EnemyList({
  enemies,
  templates,
  isLoading,
  isError,
  deletingEnemyId,
  updatingEnemyId,
  onDeleteEnemy,
  onUpdateEnemy,
}: EnemyListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">
        Carregando inimigos...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os inimigos.
      </p>
    );
  }

  if (!enemies || enemies.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {enemies.map((enemy) => {
        const template = templates.find(
          (template) => template.id === enemy.template_id,
        );

        return (
          <EnemyCard
            key={enemy.id}
            enemy={enemy}
            template={template}
            templates={templates}
            isDeleting={deletingEnemyId === enemy.id}
            isUpdating={updatingEnemyId === enemy.id}
            onDelete={onDeleteEnemy}
            onUpdate={onUpdateEnemy}
          />
        );
      })}
    </div>
  );
}
