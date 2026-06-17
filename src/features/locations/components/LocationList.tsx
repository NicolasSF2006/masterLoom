import { LocationCard } from "@/features/locations/components/LocationCard";
import type { CreateLocationFormData } from "@/features/locations/schemas/locationSchemas";
import type { Location } from "@/features/locations/types/location";
import type { Template } from "@/features/templates/types/template";

type LocationListProps = {
  locations?: Location[];
  templates: Template[];
  isLoading: boolean;
  isError: boolean;
  deletingLocationId: string | null;
  updatingLocationId: string | null;
  onDeleteLocation: (locationId: string) => void;
  onUpdateLocation: (
    locationId: string,
    data: CreateLocationFormData,
  ) => Promise<void>;
};

export function LocationList({
  locations,
  templates,
  isLoading,
  isError,
  deletingLocationId,
  updatingLocationId,
  onDeleteLocation,
  onUpdateLocation,
}: LocationListProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">
        Carregando locais...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar os locais.
      </p>
    );
  }

  if (!locations || locations.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {locations.map((location) => {
        const template = templates.find(
          (template) => template.id === location.template_id,
        );

        return (
          <LocationCard
            key={location.id}
            location={location}
            template={template}
            templates={templates}
            isDeleting={deletingLocationId === location.id}
            isUpdating={updatingLocationId === location.id}
            onDelete={onDeleteLocation}
            onUpdate={onUpdateLocation}
          />
        );
      })}
    </div>
  );
}
