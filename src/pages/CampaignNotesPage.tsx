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
import { CreateNoteForm } from "@/features/notes/components/CreateNoteForm";
import { NoteList } from "@/features/notes/components/NoteList";
import type { CreateNoteFormData } from "@/features/notes/schemas/noteSchemas";
import {
  createNote,
  deleteNote,
  getCampaignNotes,
  updateNote,
} from "@/features/notes/services/noteService";

export function CampaignNotesPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [updatingNoteId, setUpdatingNoteId] = useState<string | null>(null);

  const {
    data: notes,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campaign-notes", campaignId],
    queryFn: () => getCampaignNotes(campaignId!),
    enabled: Boolean(campaignId),
  });

  const createNoteMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-notes", campaignId],
      });

      setIsCreateDialogOpen(false);
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onMutate: (noteId) => {
      setDeletingNoteId(noteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-notes", campaignId],
      });
    },
    onSettled: () => {
      setDeletingNoteId(null);
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: updateNote,
    onMutate: (data) => {
      setUpdatingNoteId(data.noteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaign-notes", campaignId],
      });
    },
    onSettled: () => {
      setUpdatingNoteId(null);
    },
  });

  async function handleCreateNote(data: CreateNoteFormData) {
    if (!campaignId || !session?.user.id) {
      return;
    }

    await createNoteMutation.mutateAsync({
      campaignId,
      createdBy: session.user.id,
      title: data.title,
      content: data.content,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  function handleDeleteNote(noteId: string) {
    deleteNoteMutation.mutate(noteId);
  }

  async function handleUpdateNote(noteId: string, data: CreateNoteFormData) {
    await updateNoteMutation.mutateAsync({
      noteId,
      title: data.title,
      content: data.content,
      is_visible_to_players: data.is_visible_to_players,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Notas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Anotações da campanha.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Criar nota
            </Button>
          </DialogTrigger>

          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Nova nota</DialogTitle>
            </DialogHeader>

            <CreateNoteForm
              isSubmitting={createNoteMutation.isPending}
              onSubmit={handleCreateNote}
            />

            {createNoteMutation.error && (
              <p className="text-sm text-destructive">
                {createNoteMutation.error.message}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {deleteNoteMutation.error && (
        <p className="text-sm text-destructive">
          {deleteNoteMutation.error.message}
        </p>
      )}

      {updateNoteMutation.error && (
        <p className="text-sm text-destructive">
          {updateNoteMutation.error.message}
        </p>
      )}

      <NoteList
        notes={notes}
        isLoading={isLoading}
        isError={isError}
        deletingNoteId={deletingNoteId}
        updatingNoteId={updatingNoteId}
        onDeleteNote={handleDeleteNote}
        onUpdateNote={handleUpdateNote}
      />
    </div>
  );
}
