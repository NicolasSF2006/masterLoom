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
import { CreateTagForm } from "@/features/tags/components/CreateTagForm";
import { TagList } from "@/features/tags/components/TagList";
import type { CreateTagFormData } from "@/features/tags/schemas/tagSchemas";
import {
  createTag,
  deleteTag,
  getCampaignTags,
  updateTag,
} from "@/features/tags/services/tagService";

export function CampaignTagsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingTagId, setDeletingTagId] = useState<string | null>(null);
  const [updatingTagId, setUpdatingTagId] = useState<string | null>(null);

  const {
    data: tags,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-tags", campaignId],
    queryFn: () => getCampaignTags(campaignId!),
    enabled: Boolean(campaignId),
  });

  const createTagMutation = useMutation({
    mutationFn: createTag,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-tags", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const updateTagMutation = useMutation({
    mutationFn: updateTag,
    onMutate: (data) => {
      setUpdatingTagId(data.tagId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-tags", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingTagId(null);
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: deleteTag,
    onMutate: (tagId) => {
      setDeletingTagId(tagId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-tags", campaignId],
      });
    },
    onSettled: () => {
      setDeletingTagId(null);
    },
  });

  async function handleCreateTag(data: CreateTagFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createTagMutation.mutateAsync({
      campaignId,
      createdBy: session.user.id,
      name: data.name,
      color: data.color,
    });
  }

  async function handleUpdateTag(tagId: string, data: CreateTagFormData) {
    await updateTagMutation.mutateAsync({
      tagId,
      name: data.name,
      color: data.color,
    });
  }

  function handleDeleteTag(tagId: string) {
    deleteTagMutation.mutate(tagId);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Tags</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Categorias para organizar conteúdos da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar tag
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Nova tag</DialogTitle>
            </DialogHeader>

            <CreateTagForm
              isSubmitting={createTagMutation.isPending}
              onSubmit={handleCreateTag}
            />

            {createTagMutation.error && (
              <p className="text-sm text-destructive">
                {createTagMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {updateTagMutation.error && (
        <p className="text-sm text-destructive">
          {updateTagMutation.error.message}
        </p>
      )}

      {deleteTagMutation.error && (
        <p className="text-sm text-destructive">
          {deleteTagMutation.error.message}
        </p>
      )}

      <TagList
        tags={tags}
        isLoading={isLoading}
        isError={isError}
        deletingTagId={deletingTagId}
        updatingTagId={updatingTagId}
        onDeleteTag={handleDeleteTag}
        onUpdateTag={handleUpdateTag}
      />
    </div>
  );
}
