import { NoteCard } from "@/features/notes/components/NoteCard";
import type { CreateNoteFormData } from "@/features/notes/schemas/noteSchemas";
import type { CampaignNote } from "@/features/notes/types/note";

type NoteListProps = {
  notes?: CampaignNote[];
  isLoading: boolean;
  isError: boolean;
  deletingNoteId: string | null;
  updatingNoteId: string | null;
  onDeleteNote: (noteId: string) => void;
  onUpdateNote: (noteId: string, data: CreateNoteFormData) => Promise<void>;
};

export function NoteList({
  notes,
  isLoading,
  isError,
  deletingNoteId,
  updatingNoteId,
  onDeleteNote,
  onUpdateNote,
}: NoteListProps) {
  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando notas...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Não foi possível carregar as notas.
      </p>
    );
  }

  if (!notes || notes.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          isDeleting={deletingNoteId === note.id}
          isUpdating={updatingNoteId === note.id}
          onDelete={onDeleteNote}
          onUpdate={onUpdateNote}
        />
      ))}
    </div>
  );
}
