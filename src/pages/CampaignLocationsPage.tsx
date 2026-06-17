import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/features/auth/contexts/AuthContext";
import { CreateLocationForm } from "@/features/locations/components/CreateLocationForm";
import { LocationList } from "@/features/locations/components/LocationList";
import type { CreateLocationFormData } from "@/features/locations/schemas/locationSchemas";
import {
  createLocation,
  deleteLocation,
  getCampaignLocations,
  updateLocation,
} from "@/features/locations/services/locationService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignLocationsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingLocationId, setDeletingLocationId] = useState<string | null>(
    null,
  );
  const [updatingLocationId, setUpdatingLocationId] = useState<string | null>(
    null,
  );

  const {
    data: locations,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-locations", campaignId],
    queryFn: () => getCampaignLocations(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const locationTemplates = (templates || []).filter(
    (template) => template.type === "location",
  );

  const createLocationMutation = useMutation({
    mutationFn: createLocation,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-locations", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteLocationMutation = useMutation({
    mutationFn: deleteLocation,
    onMutate: (locationId) => {
      setDeletingLocationId(locationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-locations", campaignId],
      });
    },
    onSettled: () => {
      setDeletingLocationId(null);
    },
  });

  const updateLocationMutation = useMutation({
    mutationFn: updateLocation,
    onMutate: (data) => {
      setUpdatingLocationId(data.locationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-locations", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingLocationId(null);
    },
  });

  async function handleCreateLocation(data: CreateLocationFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createLocationMutation.mutateAsync({
      campaignId,
      createdBy: session.user.id,
      template_id: data.template_id,
      name: data.name,
      public_description: data.public_description,
      private_notes: data.private_notes,
      template_data_json: data.template_data_json,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  function handleDeleteLocation(locationId: string) {
    deleteLocationMutation.mutate(locationId);
  }

  async function handleUpdateLocation(
    locationId: string,
    data: CreateLocationFormData,
  ) {
    await updateLocationMutation.mutateAsync({
      locationId,
      template_id: data.template_id,
      name: data.name,
      public_description: data.public_description,
      private_notes: data.private_notes,
      template_data_json: data.template_data_json,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Locais</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Lugares importantes da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar local
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo local</DialogTitle>
            </DialogHeader>

            <CreateLocationForm
              templates={locationTemplates}
              isSubmitting={createLocationMutation.isPending}
              onSubmit={handleCreateLocation}
            />

            {createLocationMutation.error && (
              <p className="text-sm text-destructive">
                {createLocationMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteLocationMutation.error && (
        <p className="text-sm text-destructive">
          {deleteLocationMutation.error.message}
        </p>
      )}

      {updateLocationMutation.error && (
        <p className="text-sm text-destructive">
          {updateLocationMutation.error.message}
        </p>
      )}

      <LocationList
        locations={locations}
        templates={locationTemplates}
        isLoading={isLoading}
        isError={isError}
        deletingLocationId={deletingLocationId}
        updatingLocationId={updatingLocationId}
        onDeleteLocation={handleDeleteLocation}
        onUpdateLocation={handleUpdateLocation}
      />
    </div>
  );
}
