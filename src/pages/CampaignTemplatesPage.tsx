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
import { CreateTemplateForm } from "@/features/templates/components/CreateTemplateForm";
import { TemplateList } from "@/features/templates/components/TemplateList";
import type { CreateTemplateFormData } from "@/features/templates/schemas/templateSchemas";
import {
  createTemplate,
  deleteTemplate,
  getCampaignTemplates,
  updateTemplate,
} from "@/features/templates/services/templateService";

export function CampaignTemplatesPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(
    null,
  );
  const [updatingTemplateId, setUpdatingTemplateId] = useState<string | null>(
    null,
  );

  const {
    data: templates,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const createTemplateMutation = useMutation({
    mutationFn: createTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-templates", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: deleteTemplate,
    onMutate: (templateId) => {
      setDeletingTemplateId(templateId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-templates", campaignId],
      });
    },
    onSettled: () => {
      setDeletingTemplateId(null);
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: updateTemplate,
    onMutate: (data) => {
      setUpdatingTemplateId(data.templateId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-templates", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingTemplateId(null);
    },
  });

  async function handleCreateTemplate(data: CreateTemplateFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createTemplateMutation.mutateAsync({
      campaignId,
      createdBy: session.user.id,
      name: data.name,
      type: data.type,
      description: "",
      fields_json: data.fields_json,
    });
  }

  function handleDeleteTemplate(templateId: string) {
    deleteTemplateMutation.mutate(templateId);
  }

  async function handleUpdateTemplate(
    templateId: string,
    data: CreateTemplateFormData,
  ) {
    await updateTemplateMutation.mutateAsync({
      templateId,
      name: data.name,
      type: data.type,
      description: "",
      fields_json: data.fields_json,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Templates</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Modelos reutilizáveis da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar template
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Novo template</DialogTitle>
            </DialogHeader>

            <CreateTemplateForm
              isSubmitting={createTemplateMutation.isPending}
              onSubmit={handleCreateTemplate}
            />

            {createTemplateMutation.error && (
              <p className="text-sm text-destructive">
                {createTemplateMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteTemplateMutation.error && (
        <p className="text-sm text-destructive">
          {deleteTemplateMutation.error.message}
        </p>
      )}

      {updateTemplateMutation.error && (
        <p className="text-sm text-destructive">
          {updateTemplateMutation.error.message}
        </p>
      )}

      <TemplateList
        templates={templates}
        isLoading={isLoading}
        isError={isError}
        deletingTemplateId={deletingTemplateId}
        updatingTemplateId={updatingTemplateId}
        onDeleteTemplate={handleDeleteTemplate}
        onUpdateTemplate={handleUpdateTemplate}
      />
    </div>
  );
}
